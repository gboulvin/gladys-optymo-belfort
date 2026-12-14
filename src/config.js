// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest ones.
// -----------------------------------------------------------------------------

import { normalizeStopCode } from './optymo.js';

export const DEFAULT_CONFIG = {
  // Optymo stop code (see the stop list of the Optymo real-time map).
  stop: 'gare',
  // Optional line filter ("" = every line).
  line: '',
  // The `bus_approaching` trigger fires when the next bus gets this close.
  alert_minutes: 5,
  // Seconds between two reads (Gladys polls at most once a minute).
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults and force the types.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    stop: normalizeStopCode(raw.stop) ?? DEFAULT_CONFIG.stop,
    line: String(raw.line ?? DEFAULT_CONFIG.line).trim(),
    alert_minutes: Number(raw.alert_minutes ?? DEFAULT_CONFIG.alert_minutes),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}
