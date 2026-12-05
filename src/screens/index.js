import PolicyScreen from './onboarding/PolicyScreen.js';
import LoginOptionScreen from './onboarding/LoginOptionScreen.js';
import RegistrationScreen from './auth/RegistrationScreen.js';
import AccountLoginScreen from './auth/AccountLoginScreen.js';
import ScreenLockScreen from './auth/ScreenLockScreen.js';
import MpinScreen from './auth/MpinScreen.js';

/**
 * Screen registry: key -> Screen class. Adding a screen = one line here,
 * then it is available as `ctx.screens.<key>` (created lazily, once per session).
 */
export const SCREENS = Object.freeze({
  policy: PolicyScreen,
  loginOption: LoginOptionScreen,
  registration: RegistrationScreen,
  accountLogin: AccountLoginScreen,
  screenLock: ScreenLockScreen,
  mpin: MpinScreen,
});
