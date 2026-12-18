import { expect, test as base, type APIRequestContext } from '@playwright/test';
import { ProductsApi } from './products-api.js';
import { getCredentials } from './credentials.js';
import { AuthApi } from './auth-api.js';
import type { LoginResponse } from './types.js';
import { assertDefined } from '../../utils/assert-defined.js';
import { UsersApi } from './users-api.js';

type ApiFixtures = {
  productsApi: ProductsApi;
  authedRequest: APIRequestContext;
  authedUsersApi: UsersApi;
};

export const test = base.extend<ApiFixtures>({
  productsApi: async ({ request }, use) => {
    await use(new ProductsApi(request));
  },
  authedRequest: async ({ playwright, baseURL, request }, use) => {
    assertDefined(baseURL, 'baseURL is not set for this project');
    const credentials = getCredentials();
    const authApi = new AuthApi(request);
    const response = await authApi.login(credentials.email, credentials.password);
    expect(response.status(), await response.text()).toBe(200);
    const { access_token } = (await response.json()) as LoginResponse;
    const context = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${access_token}` },
    });
    await use(context);
    await context.dispose();
  },
  authedUsersApi: async ({ authedRequest }, use) => {
    await use(new UsersApi(authedRequest));
  },
});

export { expect } from '@playwright/test';
