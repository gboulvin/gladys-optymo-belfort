import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { BUS_APPROACHING_TRIGGER, stop } from '../src/devices/stop.js';
import { normalizeConfig } from '../src/config.js';

const html = await readFile(new URL('./fixtures/passage.html', import.meta.url), 'utf8');
const config = normalizeConfig();
const mockPage = (t, page = html) =>
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, text: async () => page }));
const page = (when) =>
  `<h1>Arrêt Gare</h1><div class="global"><div class="f1"><span>2</span></div><div class="f2"><b>Cravanche</b></div><div class="f3">${when}</div></div>`;

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      assert.ok(feature.name, 'name');
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
      assert.ok(feature.min <= feature.max);
      assert.equal(typeof feature.read_only, 'boolean');
      assert.equal(typeof feature.has_feedback, 'boolean');
    }
  }
});

test('the external id follows the stop and line, never a label', () => {
  const gladys = createFakeGladys();
  const a = stop.deviceExternalId(gladys, normalizeConfig({ stop: 'gare' }));
  const b = stop.deviceExternalId(gladys, normalizeConfig({ stop: 'gare', line: '2' }));
  assert.notEqual(a, b);
  assert.equal(a, stop.deviceExternalId(gladys, normalizeConfig({ stop: 'Gare' })));
});

test('polling publishes the next bus', async (t) => {
  mockPage(t);
  const gladys = createFakeGladys();
  await stop.onPoll(gladys, config);
  const ids = gladys.externalIds('bus-stop', 'gare');
  assert.equal(gladys.fake.lastState(ids.feature('next-minutes')), 0);
  assert.match(gladys.fake.lastState(ids.feature('next-bus')), /Cravanche/);
});

test('without any passage no minutes are published', async (t) => {
  mockPage(t, '<h3>Arrêt indéfini ou sans données.</h3>');
  const gladys = createFakeGladys();
  await stop.onPoll(gladys, config);
  const ids = gladys.externalIds('bus-stop', 'gare');
  assert.equal(gladys.fake.lastState(ids.feature('next-bus')), '-');
  assert.equal(gladys.fake.lastState(ids.feature('next-minutes')), undefined);
});

test('bus_approaching fires on the edge only', async (t) => {
  const gladys = createFakeGladys();
  const cfg = normalizeConfig({ stop: 'edge', alert_minutes: 5 });
  mockPage(t, page('12 min'));
  await stop.onPoll(gladys, cfg);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'too far');
  globalThis.fetch.mock.mockImplementation(async () => ({
    ok: true,
    text: async () => page('4 min'),
  }));
  await stop.onPoll(gladys, cfg);
  await stop.onPoll(gladys, cfg);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'one event for the whole approach');
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, BUS_APPROACHING_TRIGGER);
  assert.equal(event.data.minutes, 4);
  assert.equal(event.data.line, '2');
  globalThis.fetch.mock.mockImplementation(async () => ({
    ok: true,
    text: async () => page('15 min'),
  }));
  await stop.onPoll(gladys, cfg);
  globalThis.fetch.mock.mockImplementation(async () => ({
    ok: true,
    text: async () => page('3 min'),
  }));
  await stop.onPoll(gladys, cfg);
  assert.equal(gladys.fake.sceneEvents.length, 2, 'fires again for the next bus');
});

test('the test_stop action reports the next bus in four languages', async (t) => {
  mockPage(t);
  const message = await stop.actions.test_stop(createFakeGladys(), { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(message[lang], lang);
  }
});

test('the poller reads at the refresh interval and retries a failure', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  mockPage(t);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: stop.deviceExternalId(gladys, config) };
  assert.ok(findBlueprintByDevice(gladys, device, config));
  const everyThree = normalizeConfig({ poll_frequency: 180 });
  assert.equal(await pollDevice(gladys, device, everyThree), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, everyThree), false);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES * 2);
  globalThis.fetch.mock.mockImplementation(async () => {
    throw new Error('network down');
  });
  await assert.rejects(pollDevice(gladys, device, everyThree), /network down/);
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: true, text: async () => html }));
  assert.equal(await pollDevice(gladys, device, everyThree), true, 'retried at the next poll');
  assert.equal(await pollDevice(gladys, { external_id: 'other' }, everyThree), false);
});
