import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  fetchDepartures,
  minutesUntil,
  normalizeStopCode,
  parseDepartures,
} from '../src/optymo.js';

const html = await readFile(new URL('./fixtures/passage.html', import.meta.url), 'utf8');

test('parseDepartures reads the stop name and sorts the passages', () => {
  const { stopName, departures } = parseDepartures(html);
  assert.equal(stopName, 'Gare');
  assert.ok(departures.length >= 2);
  assert.equal(typeof departures[0].line, 'string');
  assert.ok(departures[0].destination.length > 0);
  for (let i = 1; i < departures.length; i += 1) {
    assert.ok(departures[i - 1].minutes <= departures[i].minutes);
  }
});

test('parseDepartures handles scheduled times and an empty page', () => {
  const page =
    '<h1>Arrêt Bavilliers</h1><div class="global"><div class="f1"><span class="cartouche">2</span></div><div class="f2"><b>Hauts De Belfort</b></div><div class="f3">18:13</div></div>';
  const now = new Date('2026-01-15T17:00:00Z'); // 18:00 in Belfort (CET)
  const { departures } = parseDepartures(page, now);
  assert.deepEqual(departures, [
    { line: '2', destination: 'Hauts De Belfort', minutes: 13, time: '18:13' },
  ]);
  assert.deepEqual(parseDepartures('<h3>Arrêt indéfini</h3>').departures, []);
});

test('minutesUntil wraps past midnight', () => {
  assert.equal(minutesUntil('00:10', new Date('2026-01-15T22:50:00Z')), 20); // 23:50 CET
});

test('normalizeStopCode only accepts slugs', () => {
  assert.equal(normalizeStopCode(' Gare '), 'gare');
  assert.equal(normalizeStopCode('a&b=c'), null);
  assert.equal(normalizeStopCode(''), null);
});

test('fetchDepartures filters by line and rejects bad input and HTTP errors', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => html }));
  const all = await fetchDepartures('gare');
  const first = all.departures[0].line;
  const filtered = await fetchDepartures('gare', { line: first });
  assert.ok(filtered.departures.every((d) => d.line === first));
  assert.match(String(globalThis.fetch.mock.calls[0].arguments[0]), /ar=gare&type=1$/);
  await assert.rejects(fetchDepartures('../x'), /Invalid stop code/);
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: false, status: 503 }));
  await assert.rejects(fetchDepartures('gare'), /HTTP 503/);
});
