import basePage from '../base/BasePage.js'

export default class LoginPage extends basePage {
  constructor(driver, platform = 'android') {
    super(driver);
    this.platform = platform;
  }

  // My Account Page
  employeeNumberFieldAccount() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/email_id' }
      : { type: '', value: '' };
  }

  passwordField() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/password' }
      : { type: '', value: '' };
  }

  forgotPasswordText() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/tvForgotPassword' }
      : { type: '', value: '' };
  }

  loginBtn() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/btnLogin' }
      : { type: '', value: '' };
  }

  // Common Function
  async loginWithPhoneLock(username, password) {
    await this.scrollTo(this.acceptBtn());
    await this.click(this.acceptBtn());
    await this.click(this.loginAssociateBtn());
    await this.click(this.alreadyRegisteredText());
    await this.setText(this.employeeNumberFieldAccount(), username);
    await this.setText(this.passwordField(), password);
    await this.click(this.loginBtn());
    await this.click(this.withPhoneLock());
    await this.click(this.saveBtnLock());
  }
}
