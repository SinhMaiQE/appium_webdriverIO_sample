/**
 * Business flow spanning several screens. Specs call flows; flows call screens;
 * screens call BaseScreen. Flows never touch locators or the driver directly.
 */
export default class LoginFlow {
  /** @param {import('../support/TestContext.js').default} ctx */
  constructor(ctx) {
    this.screens = ctx.screens;
  }

  /** Policy -> Associate -> Already registered -> credentials -> phone lock. */
  async loginWithPhoneLock({ username, password }) {
    const { policy, loginOption, registration, accountLogin, screenLock } = this.screens;
    await policy.accept();
    await loginOption.chooseAssociate();
    await registration.goToAlreadyRegistered();
    await accountLogin.login(username, password);
    await screenLock.choosePhoneLock();
  }

  /** Same as above but secures the app with an mPIN instead of the phone lock. */
  async loginWithPin({ username, password, pin }) {
    const { policy, loginOption, registration, accountLogin, screenLock, mpin } = this.screens;
    await policy.accept();
    await loginOption.chooseAssociate();
    await registration.goToAlreadyRegistered();
    await accountLogin.login(username, password);
    await screenLock.choosePin();
    await mpin.createPin(pin);
  }
}
