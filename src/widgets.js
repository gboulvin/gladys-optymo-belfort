// -----------------------------------------------------------------------------
// Dashboard widget: the next passages at the configured stop. The content is
// declarative (no HTML): the core renders it with its own theme and language.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { fetchDepartures } from './optymo.js';

const logger = createLogger({ name: 'widgets' });

export const NEXT_DEPARTURES_WIDGET = 'next_departures';
const REFRESH_ACTION = 'refresh';
const MAX_ITEMS = 6;

export const WIDGETS = {
  [NEXT_DEPARTURES_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${NEXT_DEPARTURES_WIDGET}`);
      // Short TTL: passages move every minute.
      const content = { ttl_seconds: 60 };
      let result;
      try {
        result = await fetchDepartures(config.stop, config);
      } catch (err) {
        logger.error('Optymo unreachable', err);
        return {
          ...content,
          components: [
            {
              type: 'status',
              items: [
                {
                  label: { en: 'Optymo', fr: 'Optymo', de: 'Optymo', es: 'Optymo' },
                  icon: 'wifi-off',
                  value: {
                    en: 'Unreachable',
                    fr: 'Injoignable',
                    de: 'Nicht erreichbar',
                    es: 'Inaccesible',
                  },
                  color: WIDGET_COLORS.DANGER,
                },
              ],
            },
          ],
        };
      }
      const { stopName, departures } = result;
      const title = stopName ?? config.stop;
      if (departures.length === 0) {
        return {
          ...content,
          components: [
            { type: 'text', variant: 'heading', text: title },
            {
              type: 'text',
              variant: 'body',
              text: {
                en: 'No passage announced right now.',
                fr: "Aucun passage annoncé pour l'instant.",
                de: 'Derzeit keine Abfahrt angekündigt.',
                es: 'Ningún paso anunciado por ahora.',
              },
            },
          ],
        };
      }
      return {
        ...content,
        components: [
          { type: 'text', variant: 'heading', text: title },
          {
            type: 'card-list',
            display: 'list',
            items: departures.slice(0, MAX_ITEMS).map((d) => ({
              title: d.destination.slice(0, 60),
              subtitle: {
                en: `Line ${d.line}`,
                fr: `Ligne ${d.line}`,
                de: `Linie ${d.line}`,
                es: `Línea ${d.line}`,
              },
              badge: {
                text: d.time ?? `${d.minutes} min`,
                color:
                  d.minutes <= config.alert_minutes ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
              },
            })),
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: REFRESH_ACTION, params: {} },
          },
        ],
      };
    },

    // The tap itself needs no work: the core drops its cache after a
    // successful action and refetches the content.
    async action(gladys, { actionKey }) {
      if (actionKey === REFRESH_ACTION) {
        return { en: 'Updated.', fr: 'Actualisé.', de: 'Aktualisiert.', es: 'Actualizado.' };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
