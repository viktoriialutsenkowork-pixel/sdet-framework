import { test as setup } from '@playwright/test';
import { getCredentials } from '../../src/toolshop/api/credentials.js';
import { CUSTOMER_STATE } from '../../src/toolshop/auth-state.js';
import { LoginPage } from '../../src/toolshop/login-page.js';

setup('log in as a customer', async ({ page }) => {
  const { email, password } = getCredentials();
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(email, password);
  await page.context().storageState({ path: CUSTOMER_STATE });
});
