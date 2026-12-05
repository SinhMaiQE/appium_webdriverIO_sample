import BaseScreen from '../../core/screen/BaseScreen.js';
import { defineLocators } from '../../core/locators/defineLocators.js';
import { rid } from '../androidId.js';

export default class AccountLoginScreen extends BaseScreen {
  static locators = defineLocators('AccountLoginScreen', {
    employeeNumberField: { android: rid('email_id') },
    passwordField: { android: rid('password') },
    forgotPasswordLink: { android: rid('tvForgotPassword') },
    loginBtn: { android: rid('btnLogin') },
  });

  get trait() { return this.el.employeeNumberField; }

  async login(username, password) {
    await this.type(this.el.employeeNumberField, username);
    await this.type(this.el.passwordField, password);
    await this.hideKeyboard();
    await this.tap(this.el.loginBtn);
  }

  async openForgotPassword() {
    await this.tap(this.el.forgotPasswordLink);
  }
}
