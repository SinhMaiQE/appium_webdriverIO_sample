import BaseScreen from '../../core/screen/BaseScreen.js';
import { defineLocators } from '../../core/locators/defineLocators.js';
import { rid } from '../androidId.js';

export default class MpinScreen extends BaseScreen {
  static locators = defineLocators('MpinScreen', {
    newPinField: { android: rid('mpin') },
    confirmPinField: { android: rid('confirmpin') },
    submitBtn: { android: rid('btnLogin') },
    enterPinField: { android: rid('enter_mpin') },
  });

  async createPin(pin) {
    await this.type(this.el.newPinField, pin);
    await this.type(this.el.confirmPinField, pin);
    await this.tap(this.el.submitBtn);
  }

  async enterPin(pin) {
    await this.type(this.el.enterPinField, pin);
  }
}
