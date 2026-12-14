import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { NEXT_DEPARTURES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const html = await readFile(new URL('./fixtures/passage.html', import.meta.url), 'utf8');
const gladys = createFakeGladys();
const config = normalizeConfig();
const widget = WIDGETS[NEXT_DEPARTURES_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });
const mockPage = (t, body) =>
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => body }));

test('the content with passages is valid and lists them', async (t) => {
  mockPage(t, html);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.some((c) => c.type === 'card-list'));
});

test('the empty and unreachable contents are valid too', async (t) => {
  mockPage(t, '<h3>x</h3>');
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  globalThis.fetch.mock.mockImplementation(async () => {
    throw new Error('offline');
  });
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'danger');
});

test('the refresh button is handled, an unknown action fails', async (t) => {
  mockPage(t, html);
  const { action } = (await getContent()).components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: action.key, params: {}, config });
  assert.ok(message.en);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
