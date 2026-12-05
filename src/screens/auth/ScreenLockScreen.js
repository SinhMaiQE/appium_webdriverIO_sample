import BaseScreen from '../../core/screen/BaseScreen.js';
import { defineLocators } from '../../core/locators/defineLocators.js';
import { rid } from '../androidId.js';

export default class ScreenLockScreen extends BaseScreen {
  static locators = defineLocators('ScreenLockScreen', {
    phoneLockOption: { android: rid('lockOption1') },
    pinOption: { android: rid('lockOption2') },
    saveBtn: { android: rid('button_submit') },
  });

  get trait() { return this.el.phoneLockOption; }

  async choosePhoneLock() {
    await this.tapSequence(this.el.phoneLockOption, this.el.saveBtn);
  }

  async choosePin() {
    await this.tapSequence(this.el.pinOption, this.el.saveBtn);
  }
}
