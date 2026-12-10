import { test as base } from '@playwright/test';
import { ProductsApi } from './products-api.js';

type ApiFixtures = {
  productsApi: ProductsApi;
};

export const test = base.extend<ApiFixtures>({
  productsApi: async ({ request }, use) => {
    await use(new ProductsApi(request));
  },
});

export { expect } from '@playwright/test';
