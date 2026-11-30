import { test as base } from '@playwright/test';
import { HomePage } from './home-page.js';

type ToolshopFixtures = {
  homePage: HomePage;
};

export const test = base.extend<ToolshopFixtures>({
  // homePage: the Toolshop home page, already opened, with the initial product list loaded.
  // Navigates here because every Toolshop test starts on the home page.
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await use(homePage);
  },
});

export { expect } from '@playwright/test';
