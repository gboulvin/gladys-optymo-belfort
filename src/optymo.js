// -----------------------------------------------------------------------------
// Optymo driver: reads the public "next passages" page of the Belfort network
// (https://siv.optymo.fr), the same data as the Optymo real-time map. No
// account and no API key: the service is cloud-only and takes a stop code.
//
// The page is HTML, so it is parsed with a small, tolerant regex: a layout
// change yields an empty list (reported as such), never a crash.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'optymo' });

const BASE_URL = 'https://siv.optymo.fr/passage.php';
const TIME_ZONE = 'Europe/Paris';

// Stop codes are lowercase slugs ("gare", "rtedevourvenans"): refuse anything
// else before it reaches a URL.
const STOP_CODE = /^[a-z0-9_-]{1,64}$/;

export function normalizeStopCode(value) {
  const code = String(value ?? '')
    .trim()
    .toLowerCase();
  return STOP_CODE.test(code) ? code : null;
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

// Date formatters hold native memory the GC does not see: build this one once
// and reuse it, instead of at every call.
const CLOCK_FORMAT = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/**
 * Minutes between `now` and a "HH:MM" departure shown in Belfort time.
 * A time earlier than now means tomorrow.
 */
export function minutesUntil(clock, now = new Date()) {
  const [hours, minutes] = clock.split(':').map(Number);
  const parts = CLOCK_FORMAT.formatToParts(now);
  const nowHours = Number(parts.find((p) => p.type === 'hour').value);
  const nowMinutes = Number(parts.find((p) => p.type === 'minute').value);
  const delta = hours * 60 + minutes - (nowHours * 60 + nowMinutes);
  return delta >= 0 ? delta : delta + 24 * 60;
}

/**
 * Parse the passage page.
 * @param {string} html
 * @param {Date} [now]
 * @returns {{ stopName: string|null, departures: Array<{ line: string, destination: string, minutes: number, time: string|null }> }}
 */
export function parseDepartures(html, now = new Date()) {
  const title = html.match(/<h1[^>]*>\s*Arrêt\s+([^<]*)<\/h1>/i);
  const rowPattern =
    /<div class="global(?:nob)?"><div class="f1"><span[^>]*>([^<]*)<\/span><\/div><div class="f2"><b>([^<]*)<\/b><\/div><div class="f3">([^<]*)<\/div>/g;
  const departures = [];
  for (const [, line, destination, when] of html.matchAll(rowPattern)) {
    const text = decodeEntities(when);
    const relative = text.match(/^(\d+)\s*min/i);
    const clock = text.match(/^(\d{1,2}):(\d{2})$/);
    // "A l'approche": the bus is arriving.
    const arriving = /approche/i.test(text);
    if (!relative && !clock && !arriving) {
      continue;
    }
    departures.push({
      line: decodeEntities(line),
      destination: decodeEntities(destination),
      minutes: relative ? Number(relative[1]) : arriving ? 0 : minutesUntil(text, now),
      time: clock ? text : null,
    });
  }
  departures.sort((a, b) => a.minutes - b.minutes);
  return { stopName: title ? decodeEntities(title[1]) : null, departures };
}

/**
 * Fetch the next passages of a stop, optionally for one line only.
 * @param {string} stop stop code, e.g. "gare"
 * @param {{ line?: string }} [options]
 */
export async function fetchDepartures(stop, { line = '' } = {}) {
  const code = normalizeStopCode(stop);
  if (!code) {
    throw new Error('Invalid stop code');
  }
  const url = `${BASE_URL}?ar=${encodeURIComponent(code)}&type=1`;
  logger.debug('Optymo request ->', url);
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Optymo HTTP ${response.status}`);
  }
  const parsed = parseDepartures(await response.text());
  const wanted = String(line ?? '')
    .trim()
    .toLowerCase();
  const departures = wanted
    ? parsed.departures.filter((d) => d.line.toLowerCase() === wanted)
    : parsed.departures;
  return { stop: code, stopName: parsed.stopName, departures };
}
