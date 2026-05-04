import { afterEach, after } from 'mocha';
import testContext from '../base/TestContext.js';
import Helper from './helpers.js';

/**
 * Common test setup: creates context and reads login credentials.
 *
 * @param {string} loginRole - Dot-notation path in login.json, e.g. 'associate.admin'
 * @returns {Promise<{ context: testContext, helper: Helper, credentials: { username: string, password: string } }>}
 */
export async function setupTest(loginRole = 'associate.admin') {
    const builder = new testContext.Builder();
    await builder.setup();
    const context = builder.build();

    const helper = new Helper(context.driver);
    const login = await helper.readJSON('data/login.json');

    // Resolve credentials from dot-notation path (e.g. 'associate.admin')
    const credentials = loginRole.split('.').reduce((obj, key) => obj[key], login);

    return { context, helper, credentials };
}

/**
 * Register afterEach (screenshot on failure) and after (teardown) hooks.
 *
 * @param {() => { context: testContext, helper: Helper }} getState
 */
export function registerCleanupHooks(getState) {
    afterEach(async function () {
        const { helper } = getState();
        await helper.captureScreenshotOnFailure(this);
    });
    after(async () => {
        const { context } = getState();
        await context.teardown();
    });
}
