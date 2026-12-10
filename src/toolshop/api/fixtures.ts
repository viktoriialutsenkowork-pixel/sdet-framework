import { test as base } from '@playwright/test';
import { ProductsApi } from './products-api.js';

type ApiFixtures = {
  productsApi: ProductsApi;
};

export const test = base.extend<ApiFixtures>({
  // A ProductsApi client using the project's baseURL; requests are unauthenticated.
  productsApi: async ({ request }, use) => {
    await use(new ProductsApi(request));
  },
});

export { expect } from '@playwright/test';
