import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces form strings', () => {
  const config = normalizeConfig({ stop: ' Bavilliers ', line: ' 2 ', alert_minutes: '3' });
  assert.equal(config.stop, 'bavilliers');
  assert.equal(config.line, '2');
  assert.equal(config.alert_minutes, 3);
});

test('an invalid stop code falls back to the default', () => {
  assert.equal(normalizeConfig({ stop: 'x y' }).stop, DEFAULT_CONFIG.stop);
});
