import { expect, test as setup } from '@playwright/test';
import { getCredentials } from '../../src/toolshop/api/credentials.js';
import { CUSTOMER_STATE } from '../../src/toolshop/auth-state.js';
import { TOOLSHOP_API_URL } from '../../src/toolshop/urls.js';
import { AuthApi } from '../../src/toolshop/api/auth-api.js';
import type { LoginResponse } from '../../src/toolshop/api/types.js';
import { AccountPage } from '../../src/toolshop/account-page.js';

setup('log in as a customer', async ({ page, playwright }) => {
  const { email, password } = getCredentials();
  const apiContext = await playwright.request.newContext({ baseURL: TOOLSHOP_API_URL });
  const authApi = new AuthApi(apiContext);
  const response = await authApi.login(email, password);
  expect(response.status(), 'login through the API').toBe(200);
  const { access_token } = (await response.json()) as LoginResponse;
  await apiContext.dispose();
  await page.goto('/');
  await page.evaluate((token) => localStorage.setItem('auth-token', token), access_token);
  const accountPage = new AccountPage(page);
  await accountPage.goto();
  await page.context().storageState({ path: CUSTOMER_STATE });
});
