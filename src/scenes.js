// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`). The handler receives the RESOLVED
// fields and returns the declared scalar `outputs`. Throwing fails this action
// only. Scene TRIGGERS are fired by the device (see src/devices/stop.js).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { fetchDepartures, normalizeStopCode } from './optymo.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Look up the next bus of any stop, not only the configured one.
  async get_next_departure(gladys, { fields, config }) {
    const stopCode = fields.stop ? normalizeStopCode(fields.stop) : config.stop;
    if (!stopCode) {
      throw new Error('Invalid stop code');
    }
    const line = fields.line === undefined ? config.line : String(fields.line).trim();
    logger.info(`Scene action get_next_departure <- ${stopCode} ${line}`);
    const { departures } = await fetchDepartures(stopCode, { line });
    const next = departures[0];
    return {
      found: Boolean(next),
      minutes: next ? next.minutes : -1,
      line: next ? next.line : '',
      destination: next ? next.destination : '',
    };
  },
};
