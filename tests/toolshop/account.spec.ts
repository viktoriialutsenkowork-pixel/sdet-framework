import { CUSTOMER_STATE } from '../../src/toolshop/auth-state.js';
import { expect, test } from '../../src/toolshop/fixtures.js';

test.use({ storageState: CUSTOMER_STATE });

test.describe('Account', () => {
  test('a logged-in customer sees the user menu instead of Sign in', async ({ accountPage }) => {
    await expect(accountPage.header.userMenu).toBeVisible();
    await expect(accountPage.header.signInLink).toBeHidden();
  });
});
