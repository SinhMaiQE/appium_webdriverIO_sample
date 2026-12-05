import { remote } from 'webdriverio';
import { settings } from '../../config/settings.js';
import { appIdentifier, buildCapabilities } from '../../config/capabilities.js';
import { createLogger } from '../logger/logger.js';

const log = createLogger('DriverFactory');

/**
 * Opens a new Appium session.
 * @param {'android'|'ios'} platform
 * @param {Record<string, unknown>} [capabilityOverrides]
 * @returns {Promise<WebdriverIO.Browser>}
 */
export async function createDriver(platform = settings.platform, capabilityOverrides = {}) {
  const capabilities = buildCapabilities(platform, capabilityOverrides);
  log.info(`Creating ${platform} session`);
  log.debug('Capabilities', capabilities);
  return remote({
    hostname: settings.appium.host,
    port: settings.appium.port,
    path: settings.appium.basePath,
    logLevel: settings.wdioLogLevel,
    connectionRetryCount: 2,
    capabilities,
  });
}

/**
 * Ends a session. Always tries deleteSession even if uninstall fails.
 * @param {WebdriverIO.Browser | undefined} driver
 * @param {'android'|'ios'} platform
 */
export async function destroyDriver(driver, platform = settings.platform) {
  if (!driver) return;
  try {
    const appId = appIdentifier(platform);
    if (settings.session.uninstallAppAfterRun && appId) {
      await driver.removeApp(appId);
    }
  } catch (err) {
    log.warn(`Could not uninstall app: ${err.message}`);
  } finally {
    try {
      await driver.deleteSession();
    } catch (err) {
      log.warn(`Could not delete session: ${err.message}`);
    }
  }
}
