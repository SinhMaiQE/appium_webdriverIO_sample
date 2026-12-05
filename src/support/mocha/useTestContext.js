import { after, afterEach, before } from 'mocha';
import { settings } from '../../config/settings.js';
import TestContext from '../TestContext.js';
import { captureFailureArtifacts } from '../artifacts/failureArtifacts.js';

/**
 * Registers session hooks for the surrounding `describe` and returns a getter.
 * One Appium session per describe block; screenshot on failure; always cleans up.
 *
 *   describe('Login', function () {
 *     const ctx = useTestContext();
 *     it('...', async () => { await ctx().flows.login.loginWithPhoneLock(account); });
 *   });
 *
 * @param {Parameters<typeof TestContext.create>[0]} [options]
 * @returns {() => TestContext}
 */
export function useTestContext(options) {
  let ctx = null;

  before(async function () {
    this.timeout(settings.timeouts.session);
    ctx = await TestContext.create(options);
  });

  afterEach(async function () {
    await captureFailureArtifacts(ctx?.driver, this);
  });

  after(async function () {
    this.timeout(settings.timeouts.session);
    await ctx?.dispose();
    ctx = null;
  });

  return () => {
    if (!ctx) throw new Error('TestContext is not ready: use it inside it()/beforeEach(), not at describe level');
    return ctx;
  };
}
