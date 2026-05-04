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
    host: env('APPIUM_HOST', '127.0.0.1'),
    port: envInt('APPIUM_PORT', 4723),
    autoStart: envBool('APPIUM_AUTO_START', true),
  },

  android: {
    platformVersion: env('ANDROID_PLATFORM_VERSION', '14'),
    deviceName: env('ANDROID_DEVICE_NAME', 'Android Device'),
    udid: env('ANDROID_UDID', ''),
    appPackage: env('ANDROID_APP_PACKAGE', 'com.example.sampleapp'),
    appActivity: env('ANDROID_APP_ACTIVITY', 'com.example.sampleapp.MainActivity'),
    app: path.resolve(env('ANDROID_APP_PATH', 'apps/build.apk')),
  },

  ios: {
    platformVersion: env('IOS_PLATFORM_VERSION', '17.0'),
    deviceName: env('IOS_DEVICE_NAME', 'iPhone 15'),
    udid: env('IOS_UDID', 'auto'),
    bundleId: env('IOS_BUNDLE_ID', 'com.example.sampleapp'),
    app: path.resolve(env('IOS_APP_PATH', 'apps/build.ipa')),
  },
};
