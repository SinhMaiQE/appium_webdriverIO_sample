import assert from 'node:assert/strict';
import { describe, it } from 'mocha';
import { buildCapabilities } from '../../src/config/capabilities.js';
import { loadData } from '../../src/support/data/DataLoader.js';
import TestContext from '../../src/support/TestContext.js';
import { SCREENS } from '../../src/screens/index.js';
import { FLOWS } from '../../src/flows/index.js';

describe('config & support', () => {
  it('builds capabilities without empty values', () => {
    for (const platform of ['android', 'ios']) {
      const caps = buildCapabilities(platform, { 'appium:language': 'en' });
      assert.ok(caps.platformName);
      assert.equal(caps['appium:language'], 'en');
      for (const [k, v] of Object.entries(caps)) assert.ok(v !== undefined && v !== '', k);
    }
    assert.throws(() => buildCapabilities('windows'), /Unsupported platform/);
  });

  it('resolves ${ENV} placeholders in test data and fails loudly when missing', () => {
    const prevUser = process.env.LOGIN_USERNAME;
    const prevPass = process.env.LOGIN_PASSWORD;
    try {
      process.env.LOGIN_USERNAME = 'u1';
      process.env.LOGIN_PASSWORD = 'p1';
      assert.deepEqual(loadData('login.json', 'accounts.associate'), { username: 'u1', password: 'p1' });
      delete process.env.LOGIN_PASSWORD;
      assert.throws(() => loadData('login.json', 'accounts.associate'), /LOGIN_PASSWORD/);
      assert.throws(() => loadData('login.json', 'accounts.nobody'), /not found/);
    } finally {
      process.env.LOGIN_USERNAME = prevUser ?? '';
      process.env.LOGIN_PASSWORD = prevPass ?? '';
    }
  });

  it('TestContext exposes every screen and flow lazily', () => {
    const fakeDriver = {};
    const ctx = new TestContext({ driver: fakeDriver, platform: 'android' });
    for (const key of Object.keys(SCREENS)) assert.equal(ctx.screens[key], ctx.screens[key]);
    for (const key of Object.keys(FLOWS)) assert.ok(ctx.flows[key]);
    assert.throws(() => ctx.screens.doesNotExist, /Unknown screen "doesNotExist"/);
  });
});
