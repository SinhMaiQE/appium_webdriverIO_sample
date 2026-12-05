import path from 'node:path';
import { ROOT_DIR, bool, filePath, int, oneOf, str } from './env.js';

export const PLATFORMS = Object.freeze(['android', 'ios']);

/**
 * Single source of truth for runtime configuration.
 * Everything comes from env (.env / ENV_FILE / CI variables) with safe defaults.
 */
export const settings = Object.freeze({
  rootDir: ROOT_DIR,
  platform: oneOf('TEST_PLATFORM', PLATFORMS, 'android'),
  logLevel: oneOf('LOG_LEVEL', ['error', 'warn', 'info', 'debug'], 'info'),
  wdioLogLevel: oneOf('WDIO_LOG_LEVEL', ['trace', 'debug', 'info', 'warn', 'error', 'silent'], 'warn'),

  appium: Object.freeze({
    host: str('APPIUM_HOST', '127.0.0.1'),
    port: int('APPIUM_PORT', 4723),
    basePath: str('APPIUM_BASE_PATH', '/'),
    autoStart: bool('APPIUM_AUTO_START', true),
    startTimeout: int('APPIUM_START_TIMEOUT', 60_000),
  }),

  timeouts: Object.freeze({
    element: int('ELEMENT_TIMEOUT', 15_000),
    session: int('SESSION_TIMEOUT', 180_000),
    newCommand: int('NEW_COMMAND_TIMEOUT', 300),
  }),

  android: Object.freeze({
    platformVersion: str('ANDROID_PLATFORM_VERSION'),
    deviceName: str('ANDROID_DEVICE_NAME', 'Android Device'),
    udid: str('ANDROID_UDID'),
    appPackage: str('ANDROID_APP_PACKAGE', 'com.example.sampleapp'),
    appActivity: str('ANDROID_APP_ACTIVITY'),
    app: filePath('ANDROID_APP_PATH'),
  }),

  ios: Object.freeze({
    platformVersion: str('IOS_PLATFORM_VERSION'),
    deviceName: str('IOS_DEVICE_NAME', 'iPhone 15'),
    udid: str('IOS_UDID'),
    bundleId: str('IOS_BUNDLE_ID'),
    app: filePath('IOS_APP_PATH'),
  }),

  session: Object.freeze({
    noReset: bool('NO_RESET', false),
    fullReset: bool('FULL_RESET', false),
    uninstallAppAfterRun: bool('UNINSTALL_APP_AFTER_RUN', true),
  }),

  paths: Object.freeze({
    data: path.join(ROOT_DIR, 'data'),
    reports: path.join(ROOT_DIR, 'reports'),
    mochawesome: path.join(ROOT_DIR, 'reports', 'mochawesome'),
    logs: path.join(ROOT_DIR, 'reports', 'logs'),
  }),
});
