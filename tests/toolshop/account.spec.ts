import { AdminDashboardPage } from '../../src/toolshop/admin-dashboard-page.js';
import { CUSTOMER_STATE } from '../../src/toolshop/auth-state.js';
import { expect, test } from '../../src/toolshop/fixtures.js';
import { LoginPage } from '../../src/toolshop/login-page.js';

test.use({ storageState: CUSTOMER_STATE });

test.describe('Account', () => {
  test('a logged-in customer sees the user menu instead of Sign in', async ({ accountPage }) => {
    await expect(accountPage.header.userMenu).toBeVisible();
    await expect(accountPage.header.signInLink).toBeHidden();
  });

  test('a customer is sent to the login page when opening the admin dashboard', async ({
    page,
    accountPage,
  }) => {
    await expect(accountPage.header.userMenu).toBeVisible(); // precondition: logged in as the customer
    const adminDashboardPage = new AdminDashboardPage(page);
    await adminDashboardPage.open();
    const loginPage = new LoginPage(page);
    await loginPage.waitUntilLoaded();
    await expect(adminDashboardPage.heading).toBeHidden();
  });
});
