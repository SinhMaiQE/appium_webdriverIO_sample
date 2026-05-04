import { remote } from 'webdriverio';
import { android, ios } from '../utils/platformConfig.js';
import { spawn, spawnSync } from 'child_process';
import { medium_timeout } from '../utils/constant.js';
import { testConfig } from '../config/testConfig.js';

export default class BaseTest {
  async setup(platform = testConfig.platform) {
    if (testConfig.appium.autoStart) {
      await this._startAppiumServer();
    }

    const config = platform === 'ios' ? ios : android;
    this.driver = await remote(config);
  }

  async _startAppiumServer() {
    this.appiumProcess = spawn('npx', ['appium', '--port', String(testConfig.appium.port)], {
      stdio: 'inherit',
      shell: true
    });

    await new Promise(resolve => setTimeout(resolve, medium_timeout));
  }

  _stopAppiumServer() {
    if (!this.appiumProcess) return;

    try {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', String(this.appiumProcess.pid), '/t', '/f'], { shell: true });
      } else {
        this.appiumProcess.kill('SIGTERM');
      }
    } catch (_) {
      // best-effort cleanup
    }
    this.appiumProcess = null;
  }

  async teardown() {
    try {
      if (this.driver) {
        const platform = (this.driver.capabilities.platformName || '').toLowerCase();
        if (platform === 'android') {
          const appPackage = this.driver.capabilities.appPackage;
          if (appPackage) await this.driver.removeApp(appPackage);
        } else if (platform === 'ios') {
          const bundleId = this.driver.capabilities.bundleId;
          if (bundleId) await this.driver.removeApp(bundleId);
        }
      }
    } finally {
      if (this.driver) {
        await this.driver.deleteSession();
      }
      this._stopAppiumServer();
    }
  }
}
