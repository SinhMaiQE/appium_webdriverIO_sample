import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

function env(name, fallback = '') {
  return process.env[name] ?? fallback;
}

function envInt(name, fallback) {
  const v = Number(env(name, String(fallback)));
  return Number.isFinite(v) ? v : fallback;
}

function envBool(name, fallback = false) {
  const v = env(name, String(fallback)).toLowerCase();
  return v === 'true' || v === '1';
}

export const testConfig = {
  platform: env('TEST_PLATFORM', 'android').toLowerCase(),

  appium: {
    host: env('APPIUM_HOST'),
    port: envInt('APPIUM_PORT'),
    autoStart: envBool('APPIUM_AUTO_START'),
  },

  android: {
    platformVersion: env('ANDROID_PLATFORM_VERSION'),
    deviceName: env('ANDROID_DEVICE_NAME'),
    udid: env('ANDROID_UDID'),
    appPackage: env('ANDROID_APP_PACKAGE'),
    appActivity: env('ANDROID_APP_ACTIVITY'),
    app: path.resolve(env('ANDROID_APP_PATH')),
  },

  ios: {
    platformVersion: env('IOS_PLATFORM_VERSION'),
    deviceName: env('IOS_DEVICE_NAME'),
    udid: env('IOS_UDID'),
    bundleId: env('IOS_BUNDLE_ID'),
    app: path.resolve(env('IOS_APP_PATH')),
  },
};
