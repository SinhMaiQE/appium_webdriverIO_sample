import { settings } from '../../config/settings.js';
import { appiumServer } from '../../core/appium/AppiumServer.js';

/**
 * Mocha root hook plugin (loaded via .mocharc `require`):
 * Appium starts once for the whole run, not once per spec file.
 */
export const mochaHooks = {
  async beforeAll() {
    if (!settings.appium.autoStart) return;
    this.timeout(settings.appium.startTimeout + 5_000);
    await appiumServer.start();
  },
  async afterAll() {
    await appiumServer.stop();
  },
};
