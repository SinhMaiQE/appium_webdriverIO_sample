import fs from 'fs';
import { long_timeout, quick_timeout } from '../utils/constant.js';

export default class BasePage {
  constructor(driver) {
    if (!driver) throw new Error('Driver is required to create a page object');
    this.driver = driver;
  }

  async findElement(locator, timeout = long_timeout, retries = 2) {
    if (!locator || !locator.type || !locator.value) {
      throw new Error(`Invalid locator: ${JSON.stringify(locator)}`);
    }

    const { type, value } = locator;
    let lastError;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        let element;
        switch (type) {
          case "id":
            element = await this.driver.$(`id=${value}`);
            break;
          case "xpath":
            element = await this.driver.$(value);
            break;
          case "accessibility_id":
            element = await this.driver.$(`~${value}`);
            break;
          case "android_uiautomator":
            element = await this.driver.$(`android=${value}`);
            break;
          default:
            throw new Error(`Unknown locator type: ${type}`);
        }
        await element.waitForDisplayed({ timeout });
        return element;
      } catch (error) {
        lastError = error;
        if (attempt < retries) {
          await this.driver.pause(quick_timeout);
        }
      }
    }

    throw new Error(`Element not found after ${retries + 1} attempts: ${JSON.stringify(locator)}. ${lastError?.message ?? ''}`);
  }

  async click(locator) {
    const element = await this.findElement(locator);
    await element.waitForEnabled({ timeout: long_timeout });
    await element.click();
  }

  async setText(locator, text) {
    const element = await this.findElement(locator);
    await element.waitForEnabled({ timeout: long_timeout });
    await element.setValue(text);
  }

  async getText(locator) {
    const element = await this.findElement(locator);
    return await element.getAttribute('content-desc');
  }

  async scrollTo(locator) {
    const element = await this.findElement(locator);
    await element.scrollIntoView();
  }

  async scrollToBottom(maxTries = 1) {
    const platform = (this.driver.capabilities.platformName || '').toLowerCase();
    if (platform === 'android') {
      let canScroll = true;
      let tries = maxTries;
      while (canScroll && tries > 0) {
        await this.driver.$('android=new UiScrollable(new UiSelector().scrollable(true)).scrollToEnd(1)');
        await this.driver.pause(quick_timeout);
        tries--;
      }
      await this.driver.pause(quick_timeout);
    }
  }

  async clearAndSetText(locatorDelete, locatorField, locatorSearch, text) {
    await this.click(locatorDelete);
    await this.click(locatorField);
    await this.setText(locatorField, text);
    await this.click(locatorSearch);
  }

  async clickAndSetText(locator, text) {
    await this.click(locator);
    await this.setText(locator, text);
  }

  async selectDropdownOption(locationDropdown, locatorOption) {
    await this.click(locationDropdown);
    await this.click(locatorOption);
  }

  async uploadFileToDevice(driver, localPath, devicePath) {
    const fileData = fs.readFileSync(localPath);
    const base64Data = Buffer.from(fileData).toString('base64');
    await driver.pushFile(devicePath, base64Data);
  }

  async clickSequence(...locators) {
    for (const locator of locators) {
      await this.click(locator);
    }
  }

  async assertVisible(locator, expected = true, timeout = expected ? long_timeout : quick_timeout) {
    let isVisible = false;
    try {
      const element = await this.findElement(locator, timeout, 0);
      isVisible = await element.isDisplayed();
    } catch (e) {
      isVisible = false;
    }
    if (isVisible !== expected) {
      throw new Error(
        `Element visibility assertion failed: expected ${expected}, got ${isVisible} for locator ${JSON.stringify(locator)}`
      );
    }
  }
}
