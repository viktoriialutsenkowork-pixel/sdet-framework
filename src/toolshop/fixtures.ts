import { test as base, expect } from '@playwright/test';
import { HomePage } from './home-page.js';

export type ConsoleErrorMode = 'report' | 'fail';

export type ToolshopOptions = {
  consoleErrorMode: ConsoleErrorMode;
};

type ToolshopFixtures = {
  homePage: HomePage;
  consoleErrors: string[];
};

export const test = base.extend<ToolshopFixtures & ToolshopOptions>({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await use(homePage);
  },
  consoleErrorMode: ['report', { option: true }],
  consoleErrors: [
    async ({ page, consoleErrorMode }, use, testInfo) => {
      const errors: string[] = [];

      page.on('console', (message) => {
        if (message.type() === 'error') {
          errors.push(`${message.text()} (at ${message.location().url})`);
        }
      });

      await use(errors);

      if (errors.length > 0) {
        await testInfo.attach('browser console errors', {
          body: errors.join('\n'),
          contentType: 'text/plain',
        });
      }
      if (consoleErrorMode === 'fail') {
        expect(errors, 'browser console errors').toEqual([]);
      }
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
