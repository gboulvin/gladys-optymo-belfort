import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';

const html = await readFile(new URL('./fixtures/passage.html', import.meta.url), 'utf8');
const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();
const gladys = createFakeGladys();
const action = manifest.scene_actions.find((a) => a.key === 'get_next_departure');

test('get_next_departure returns exactly the declared outputs', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => html }));
  const outputs = await SCENE_ACTIONS.get_next_departure(gladys, { fields: {}, config });
  assert.deepEqual(Object.keys(outputs).sort(), action.outputs.map((o) => o.key).sort());
  assert.equal(outputs.found, true);
  assert.equal(typeof outputs.minutes, 'number');
});

test('get_next_departure uses the stop field and tells when nothing comes', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => '<h3>x</h3>' }));
  const outputs = await SCENE_ACTIONS.get_next_departure(gladys, {
    fields: { stop: 'bavilliers', line: '9' },
    config,
  });
  assert.match(String(globalThis.fetch.mock.calls[0].arguments[0]), /ar=bavilliers/);
  assert.deepEqual(outputs, { found: false, minutes: -1, line: '', destination: '' });
});

test('get_next_departure refuses an invalid stop', async () => {
  await assert.rejects(
    SCENE_ACTIONS.get_next_departure(gladys, { fields: { stop: 'a b' }, config }),
    /Invalid stop/,
  );
});
