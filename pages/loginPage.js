import basePage from '../base/BasePage.js'

export default class LoginPage extends basePage {
  constructor(driver, platform = 'android') {
    super(driver);
    this.platform = platform;
  }

  // Policy page
  acceptBtn() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/btnAccept' }
      : { type: '', value: '' };
  }

  // Login Option Page
  loginAssociateBtn() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/btnLoginAssociate' }
      : { type: '', value: '' };
  }

  loginCandidateBtn() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/btnLoginCandidate' }
      : { type: '', value: '' };
  }

  // Registration Page 
  employeeNumberField() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/et_email' }
      : { type: '', value: '' };
  }

  mobileNumberField() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/et_phone' }
      : { type: '', value: '' };
  }

  alreadyRegisteredText() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/tvRegistered' }
      : { type: '', value: '' };
  }

  backBtn() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/btnBack' }
      : { type: '', value: '' };
  }

  submitBtn() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/btnSubmit' }
      : { type: '', value: '' };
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

  // Screen Lock Page
  withPhoneLock() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/lockOption1' }
      : { type: '', value: '' };
  }

  withPIN() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/lockOption2' }
      : { type: '', value: '' };
  }

  saveBtnLock() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/button_submit' }
      : { type: '', value: '' };
  }

  // Create mPIN Page
  newmPIN() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/mpin' }
      : { type: '', value: '' };
  }

  confirmmPIN() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/confirmpin' }
      : { type: '', value: '' };
  }

  submitBtnLogin() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/btnLogin' }
      : { type: '', value: '' };
  }

  // Arena Login Page
  entermPIN() {
    return this.platform === 'android'
      ? { type: 'id', value: 'com.example.sampleapp:id/enter_mpin' }
      : { type: '', value: '' };
  }

  // Common Function
  async loginAssociateAssistantWithPhoneLock(username, password) {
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

  async loginAssociateAssistantWithPIN(username, password, PIN = '1234') {
    await this.scrollTo(this.acceptBtn());
    await this.click(this.acceptBtn());
    await this.click(this.loginAssociateBtn());
    await this.click(this.alreadyRegisteredText());
    await this.setText(this.employeeNumberFieldAccount(), username);
    await this.setText(this.passwordField(), password);
    await this.click(this.loginBtn());
    await this.click(this.withPIN());
    await this.click(this.saveBtnLock());
    await this.setText(this.newmPIN(), PIN);
    await this.setText(this.confirmmPIN(), PIN);
    await this.click(this.submitBtnLogin());
    await this.setText(this.entermPIN(), PIN);
    await this.click(this.submitBtnLogin());
  }
}
