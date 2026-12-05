import BaseScreen from '../../core/screen/BaseScreen.js';
import { defineLocators } from '../../core/locators/defineLocators.js';
import { rid } from '../androidId.js';

export default class PolicyScreen extends BaseScreen {
  static locators = defineLocators('PolicyScreen', {
    acceptBtn: { android: rid('btnAccept') },
  });

  get trait() { return this.el.acceptBtn; }

  async accept() {
    await this.scrollIntoView(this.el.acceptBtn);
    await this.tap(this.el.acceptBtn);
  }
}
