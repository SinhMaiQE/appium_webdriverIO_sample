import assert from 'node:assert/strict';
import { describe, it } from 'mocha';
import { by, toSelector } from '../../src/core/locators/by.js';
import { defineLocators, resolveLocators } from '../../src/core/locators/defineLocators.js';
import { SCREENS } from '../../src/screens/index.js';

describe('locators', () => {
  it('converts every strategy to a WebdriverIO selector', () => {
    assert.equal(toSelector(by.id('pkg:id/a')), 'id=pkg:id/a');
    assert.equal(toSelector(by.accessibilityId('Login')), '~Login');
    assert.equal(toSelector(by.xpath('//a')), '//a');
    assert.equal(toSelector(by.uiautomator('new UiSelector()')), 'android=new UiSelector()');
    assert.equal(toSelector(by.iosPredicate('name == "a"')), '-ios predicate string:name == "a"');
    assert.equal(toSelector(by.iosClassChain('**/XCUIElementTypeButton')), '-ios class chain:**/XCUIElementTypeButton');
  });

  it('rejects invalid locators', () => {
    assert.throws(() => toSelector({ strategy: 'id', value: '' }), /Invalid locator/);
    assert.throws(() => toSelector({ strategy: 'nope', value: 'x' }), /Invalid locator/);
  });

  it('throws a clear error when a locator is missing for the platform', () => {
    const el = resolveLocators(defineLocators('Demo', { btn: { android: by.id('x') } }), 'ios');
    assert.throws(() => el.btn, /"Demo.btn" is not defined for platform "ios"/);
  });

  it('every registered screen resolves all its Android locators', () => {
    for (const [key, Screen] of Object.entries(SCREENS)) {
      const el = resolveLocators(Screen.locators, 'android');
      for (const name of Object.keys(Screen.locators.definitions)) {
        assert.doesNotThrow(() => toSelector(el[name]), `${key}.${name}`);
      }
    }
  });
});
