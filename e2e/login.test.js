import { before, describe, it } from "mocha";
import { setupTest, registerCleanupHooks } from '../utils/fixtures.js';

describe('Login flow', function () {
    let context, helper, credentials;

    before(async () => {
        ({ context, helper, credentials } = await setupTest('associate.admin'));
    });

    it('Login successfully with PIN', async () => {
        await context.loginPage.loginAssociateAssistantWithPIN(
            credentials.username,
            credentials.password
        );
    });

    registerCleanupHooks(() => ({ context, helper }));
});
