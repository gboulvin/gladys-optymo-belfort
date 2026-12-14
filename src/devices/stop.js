// -----------------------------------------------------------------------------
// Device type: BUS STOP.
// One device per configured Optymo stop (and optional line). Polled sensors:
// minutes before the next bus, and a text with its line and destination.
// It also fires the `bus_approaching` scene trigger when the next bus gets
// within the user's alert threshold.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchDepartures } from '../optymo.js';

const DEVICE_TYPE = 'bus-stop';
const logger = createLogger({ name: DEVICE_TYPE });

const FEATURE = { NEXT_MINUTES: 'next-minutes', NEXT_BUS: 'next-bus' };

// Scene trigger key, as declared in the manifest. Keys are forever.
export const BUS_APPROACHING_TRIGGER = 'bus_approaching';

// Last "is the next bus within the threshold" answer per device: the trigger
// fires on the edge only, never on every poll.
const wasApproaching = new Map();

// The platform id is the stop code (+ line): stable, unlike the display name.
function platformId(config) {
  return config.line ? `${config.stop}-${config.line.toLowerCase()}` : config.stop;
}

export const stop = {
  key: DEVICE_TYPE,
  sceneTriggers: [BUS_APPROACHING_TRIGGER],

  deviceExternalId(gladys, config) {
    return gladys.externalIds(DEVICE_TYPE, platformId(config)).device;
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    return {
      name: `Optymo ${config.stop}${config.line ? ` (${config.line})` : ''}`,
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Next bus in',
          external_id: ids.feature(FEATURE.NEXT_MINUTES),
          category: DEVICE_FEATURE_CATEGORIES.DURATION,
          type: DEVICE_FEATURE_TYPES.DURATION.INTEGER,
          unit: DEVICE_FEATURE_UNITS.MINUTES,
          min: 0,
          max: 1440,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Next bus',
          external_id: ids.feature(FEATURE.NEXT_BUS),
          category: DEVICE_FEATURE_CATEGORIES.TEXT,
          type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
          min: 0,
          max: 0,
          read_only: true,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  actions: {
    async test_stop(gladys, { config }) {
      const { stopName, departures } = await fetchDepartures(config.stop, config);
      if (departures.length === 0) {
        return {
          en: `Stop "${config.stop}" answered, but no passage is announced right now.`,
          fr: `L'arrêt « ${config.stop} » répond, mais aucun passage n'est annoncé pour le moment.`,
          de: `Haltestelle „${config.stop}“ antwortet, aber derzeit ist keine Abfahrt angekündigt.`,
          es: `La parada «${config.stop}» responde, pero no hay pasos anunciados ahora.`,
        };
      }
      const next = departures[0];
      const name = stopName ?? config.stop;
      return {
        en: `${name}: line ${next.line} to ${next.destination} in ${next.minutes} min.`,
        fr: `${name} : ligne ${next.line} vers ${next.destination} dans ${next.minutes} min.`,
        de: `${name}: Linie ${next.line} nach ${next.destination} in ${next.minutes} Min.`,
        es: `${name}: línea ${next.line} a ${next.destination} en ${next.minutes} min.`,
      };
    },
  },

  async onPoll(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    const { stopName, departures } = await fetchDepartures(config.stop, config);
    const next = departures[0];
    logger.info(`Polled ${config.stop}: ${departures.length} passage(s)`);

    const states = [
      {
        device_feature_external_id: ids.feature(FEATURE.NEXT_BUS),
        text: next ? `${next.line} → ${next.destination}` : '-',
      },
    ];
    // No state without a passage: a fake 0 would look like a bus at the stop.
    if (next) {
      states.push({
        device_feature_external_id: ids.feature(FEATURE.NEXT_MINUTES),
        state: Math.min(next.minutes, 1440),
      });
    }
    await gladys.publishStates(states);

    const approaching = Boolean(next) && next.minutes <= config.alert_minutes;
    const before = wasApproaching.get(ids.device) ?? false;
    wasApproaching.set(ids.device, approaching);
    if (approaching && !before) {
      await gladys.publishSceneEvent(BUS_APPROACHING_TRIGGER, {
        device: ids.device,
        stop: stopName ?? config.stop,
        line: next.line,
        destination: next.destination,
        minutes: next.minutes,
      });
    }
  },
};
