import { settings } from '../config/settings.js';
import { createDriver, destroyDriver } from '../core/driver/DriverFactory.js';
import { SCREENS } from '../screens/index.js';
import { FLOWS } from '../flows/index.js';

/** Builds an object whose properties instantiate registry entries on first access. */
function lazyRegistry(registry, kind, factory) {
  const cache = new Map();
  const target = {};
  for (const key of Object.keys(registry)) {
    Object.defineProperty(target, key, {
      enumerable: true,
      get() {
        if (!cache.has(key)) cache.set(key, factory(registry[key]));
        return cache.get(key);
      },
    });
  }
  return new Proxy(Object.freeze(target), {
    get(obj, prop) {
      if (typeof prop === 'string' && !(prop in obj) && prop !== 'then') {
        throw new Error(`Unknown ${kind} "${prop}". Registered: ${Object.keys(registry).join(', ')}`);
      }
      return Reflect.get(obj, prop);
    },
  });
}

/**
 * One Appium session + the screens and flows bound to it.
 *
 *   const ctx = await TestContext.create();
 *   await ctx.flows.login.loginWithPhoneLock(account);
 *   await ctx.screens.accountLogin.openForgotPassword();
 *   await ctx.dispose();
 */
export default class TestContext {
  constructor({ driver, platform }) {
    this.driver = driver;
    this.platform = platform;
    this.screens = lazyRegistry(SCREENS, 'screen', (Screen) => new Screen(driver, platform));
    this.flows = lazyRegistry(FLOWS, 'flow', (Flow) => new Flow(this));
  }

  /**
   * @param {{ platform?: 'android'|'ios', capabilities?: Record<string, unknown> }} [options]
   */
  static async create({ platform = settings.platform, capabilities = {} } = {}) {
    const driver = await createDriver(platform, capabilities);
    return new TestContext({ driver, platform });
  }

  async dispose() {
    await destroyDriver(this.driver, this.platform);
    this.driver = null;
  }
}
