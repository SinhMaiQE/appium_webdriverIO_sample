import fs from 'node:fs/promises';
import { settings } from '../../config/settings.js';
import { Timeout } from '../../config/timeouts.js';
import { describeLocator, toSelector } from '../locators/by.js';
import { resolveLocators } from '../locators/defineLocators.js';

/**
 * Base class of every Screen Object. Holds generic, platform-agnostic actions only;
 * business steps belong in screens (one screen) or flows (several screens).
 *
 * Subclasses set `static locators = defineLocators(...)` and use `this.el.<name>`.
 * Optionally override `get trait()` with a locator that proves the screen is shown.
 */
export default class BaseScreen {
  /** @type {ReturnType<import('../locators/defineLocators.js').defineLocators> | null} */
  static locators = null;

  /**
   * @param {WebdriverIO.Browser} driver
   * @param {'android'|'ios'} platform
   */
  constructor(driver, platform) {
    if (!driver) throw new Error(`${new.target.name}: driver is required`);
    if (!platform) throw new Error(`${new.target.name}: platform is required`);
    this.driver = driver;
    this.platform = platform;
    const defs = new.target.locators;
    this.el = defs ? resolveLocators(defs, platform) : Object.freeze({});
  }

  get isAndroid() { return this.platform === 'android'; }
  get isIOS() { return this.platform === 'ios'; }

  /** Locator that identifies this screen; override in subclasses. */
  get trait() { return null; }

  // ---------- Finding ----------

  async find(locator, { timeout = settings.timeouts.element, retries = 1 } = {}) {
    const selector = toSelector(locator);
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const element = await this.driver.$(selector);
        await element.waitForDisplayed({ timeout });
        return element;
      } catch (err) {
        lastError = err;
        if (attempt < retries) await this.driver.pause(Timeout.QUICK);
      }
    }
    throw new Error(
      `[${this.constructor.name}] Element not displayed after ${retries + 1} attempt(s): ` +
      `${describeLocator(locator)}. ${lastError?.message ?? ''}`,
    );
  }

  async findAll(locator) {
    return this.driver.$$(toSelector(locator));
  }

  async isVisible(locator, timeout = Timeout.QUICK) {
    try {
      await this.find(locator, { timeout, retries: 0 });
      return true;
    } catch {
      return false;
    }
  }

  async waitForHidden(locator, timeout = settings.timeouts.element) {
    const element = await this.driver.$(toSelector(locator));
    await element.waitForDisplayed({ timeout, reverse: true });
  }

  /** Waits until the screen's trait is visible. Returns `this` for chaining. */
  async waitForScreen(timeout = settings.timeouts.element) {
    if (!this.trait) throw new Error(`${this.constructor.name} has no trait locator`);
    await this.find(this.trait, { timeout });
    return this;
  }

  // ---------- Actions ----------

  async tap(locator) {
    const element = await this.find(locator);
    await element.waitForEnabled({ timeout: settings.timeouts.element });
    await element.click();
  }

  async tapSequence(...locators) {
    for (const locator of locators) await this.tap(locator);
  }

  async type(locator, text, { clear = true } = {}) {
    const element = await this.find(locator);
    await element.waitForEnabled({ timeout: settings.timeouts.element });
    if (clear) await element.clearValue();
    await element.addValue(String(text));
  }

  async getText(locator) {
    const element = await this.find(locator);
    return element.getText();
  }

  async getAttribute(locator, name) {
    const element = await this.find(locator);
    return element.getAttribute(name);
  }

  async selectOption(dropdownLocator, optionLocator) {
    await this.tap(dropdownLocator);
    await this.tap(optionLocator);
  }

  async hideKeyboard() {
    if (await this.driver.isKeyboardShown()) await this.driver.hideKeyboard();
  }

  // ---------- Scrolling ----------

  /** Swipes until the element is displayed (works for Android and iOS). */
  async scrollIntoView(locator, { direction = 'down', maxScrolls = 10 } = {}) {
    const element = await this.driver.$(toSelector(locator));
    if (!(await element.isDisplayed())) {
      await element.scrollIntoView({ direction, maxScrolls });
    }
    return this.find(locator);
  }

  async scrollToEnd(maxSwipes = 5) {
    if (this.isAndroid) {
      await this.driver.$(`android=new UiScrollable(new UiSelector().scrollable(true)).scrollToEnd(${maxSwipes})`);
    } else {
      for (let i = 0; i < maxSwipes; i++) {
        await this.driver.execute('mobile: swipe', { direction: 'up' });
      }
    }
  }

  // ---------- Assertions ----------

  async assertVisible(locator, expected = true) {
    const timeout = expected ? settings.timeouts.element : Timeout.QUICK;
    const visible = await this.isVisible(locator, timeout);
    if (visible !== expected) {
      throw new Error(
        `[${this.constructor.name}] Expected ${describeLocator(locator)} to be ` +
        `${expected ? 'visible' : 'hidden'}, but it was ${visible ? 'visible' : 'hidden'}`,
      );
    }
  }

  // ---------- Device ----------

  async pushFile(localPath, devicePath) {
    const data = await fs.readFile(localPath);
    await this.driver.pushFile(devicePath, data.toString('base64'));
  }
}
