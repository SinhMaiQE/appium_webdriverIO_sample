import { settings } from './settings.js';

/** Drops undefined/empty values so Appium falls back to its own defaults. */
function compact(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== ''));
}

const common = () => ({
  'appium:noReset': settings.session.noReset,
  'appium:fullReset': settings.session.fullReset,
  'appium:newCommandTimeout': settings.timeouts.newCommand,
});

const builders = {
  android: ({ android: a }) => ({
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:platformVersion': a.platformVersion,
    'appium:deviceName': a.deviceName,
    'appium:udid': a.udid,
    'appium:app': a.app,
    'appium:appPackage': a.appPackage,
    'appium:appActivity': a.appActivity,
    'appium:autoGrantPermissions': true,
    ...common(),
  }),

  ios: ({ ios: i }) => ({
    platformName: 'iOS',
    'appium:automationName': 'XCUITest',
    'appium:platformVersion': i.platformVersion,
    'appium:deviceName': i.deviceName,
    'appium:udid': i.udid,
    'appium:app': i.app,
    'appium:bundleId': i.bundleId,
    'appium:autoAcceptAlerts': true,
    ...common(),
  }),
};

/**
 * @param {'android'|'ios'} platform
 * @param {Record<string, unknown>} [overrides] extra capabilities for a specific suite
 */
export function buildCapabilities(platform, overrides = {}) {
  const build = builders[platform];
  if (!build) throw new Error(`Unsupported platform "${platform}"`);
  return compact({ ...build(settings), ...overrides });
}

/** Identifier used to uninstall the app under test after the session. */
export function appIdentifier(platform) {
  return platform === 'ios' ? settings.ios.bundleId : settings.android.appPackage;
}
