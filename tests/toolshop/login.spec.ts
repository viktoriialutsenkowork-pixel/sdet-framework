import { getCredentials } from '../../src/toolshop/api/credentials.js';
import { expect, test } from '../../src/toolshop/fixtures.js';

test.describe('Login', () => {
  test('a customer can log in with valid credentials', async ({ loginPage }) => {
    const { email, password } = getCredentials();
    const accountPage = await loginPage.login(email, password);
    await expect(accountPage.header.userMenu).toBeVisible();
  });
});
