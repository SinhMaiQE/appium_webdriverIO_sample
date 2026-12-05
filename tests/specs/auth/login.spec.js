import { describe, it } from 'mocha';
import { getAccount, useTestContext } from '../../../src/index.js';

describe('Auth - Login', function () {
  const ctx = useTestContext();

  it('@smoke associate logs in and secures the app with phone lock', async () => {
    await ctx().flows.login.loginWithPhoneLock(getAccount('associate'));
  });
});
