import { testConfig } from '../config/testConfig.js';

export const android = {
  hostname: testConfig.appium.host,
  port: testConfig.appium.port,
  path: '/',
  logLevel: 'info',
  capabilities: {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:platformVersion': testConfig.android.platformVersion,
    'appium:deviceName': testConfig.android.deviceName,
    'appium:udid': testConfig.android.udid,
    'appium:appPackage': testConfig.android.appPackage,
    'appium:appActivity': testConfig.android.appActivity,
    'appium:app': testConfig.android.app,
    'appium:noReset': false,
    'appium:fullReset': false,
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': 300
  }
};

export const ios = {
  hostname: testConfig.appium.host,
  port: testConfig.appium.port,
  path: '/',
  logLevel: 'info',
  capabilities: {
    platformName: 'IOS',
    'appium:platformVersion': testConfig.ios.platformVersion,
    'appium:automationName': 'XCUITest',
    'appium:deviceName': testConfig.ios.deviceName,
    'appium:udid': testConfig.ios.udid,
    'appium:bundleId': testConfig.ios.bundleId,
    'appium:app': testConfig.ios.app,
    'appium:noReset': false,
    'appium:fullReset': false,
    'appium:autoAcceptAlerts': true,
    'appium:newCommandTimeout': 300
  }
};
