import { test as setup } from '@playwright/test';
import { ADMIN_STATE, CUSTOMER_STATE, storeToken } from '../../src/toolshop/auth-state.js';
import { AccountPage } from '../../src/toolshop/account-page.js';
import { getToken } from '../../src/toolshop/api/get-token.js';
import { AdminDashboardPage } from '../../src/toolshop/admin-dashboard-page.js';

setup('log in as a customer', async ({ page, playwright }) => {
  const token = await getToken(playwright.request, 'customer');
  await storeToken(page, token);
  const accountPage = new AccountPage(page);
  await accountPage.goto();
  await page.context().storageState({ path: CUSTOMER_STATE });
});

setup('log in as an admin', async ({ page, playwright }) => {
  const token = await getToken(playwright.request, 'admin');
  await storeToken(page, token);
  const adminDashboardPage = new AdminDashboardPage(page);
  await adminDashboardPage.goto();
  await page.context().storageState({ path: ADMIN_STATE });
});
