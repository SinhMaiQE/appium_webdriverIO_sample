import BaseScreen from '../../core/screen/BaseScreen.js';
import { defineLocators } from '../../core/locators/defineLocators.js';
import { rid } from '../androidId.js';

export default class RegistrationScreen extends BaseScreen {
  static locators = defineLocators('RegistrationScreen', {
    employeeNumberField: { android: rid('et_email') },
    mobileNumberField: { android: rid('et_phone') },
    alreadyRegisteredLink: { android: rid('tvRegistered') },
    backBtn: { android: rid('btnBack') },
    submitBtn: { android: rid('btnSubmit') },
  });

  get trait() { return this.el.employeeNumberField; }

  async goToAlreadyRegistered() {
    await this.tap(this.el.alreadyRegisteredLink);
  }

  async register({ employeeNumber, mobileNumber }) {
    await this.type(this.el.employeeNumberField, employeeNumber);
    await this.type(this.el.mobileNumberField, mobileNumber);
    await this.tap(this.el.submitBtn);
  }
}
