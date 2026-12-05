import BaseScreen from '../../core/screen/BaseScreen.js';
import { defineLocators } from '../../core/locators/defineLocators.js';
import { rid } from '../androidId.js';

export default class LoginOptionScreen extends BaseScreen {
  static locators = defineLocators('LoginOptionScreen', {
    associateBtn: { android: rid('btnLoginAssociate') },
    candidateBtn: { android: rid('btnLoginCandidate') },
  });

  get trait() { return this.el.associateBtn; }

  async chooseAssociate() {
    await this.tap(this.el.associateBtn);
  }

  async chooseCandidate() {
    await this.tap(this.el.candidateBtn);
  }
}
