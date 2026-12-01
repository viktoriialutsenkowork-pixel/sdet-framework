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
  // homePage: the Toolshop home page, already opened, with the initial product list loaded.
  // Navigates here because every Toolshop test starts on the home page.
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await use(homePage);
  },
  // 'report' (default) only attaches console errors to the report;
  // 'fail' also fails the test. Set per project in playwright.config.ts.
  consoleErrorMode: ['report', { option: true }],
  // consoleErrors: collects every browser console error during a test, with its source URL,
  // and attaches them to the test report. Whether it also FAILS the test depends on consoleErrorMode.
  // Known noise: the app logs expected 401s for guests (/users/me), so 'fail' mode fails every test
  // until an allow-list exists.
  // AUTOMATIC: runs for every Toolshop test, even though no test asks for it.
  consoleErrors: [
    async ({ page, consoleErrorMode }, use, testInfo) => {
      // testInfo: the third parameter, describes the running test
      const errors: string[] = [];

      page.on('console', (message) => {
        if (message.type() === 'error') {
          // message.location().url: the URL the message came from (e.g. the failed /users/me request)
          errors.push(`${message.text()} (at ${message.location().url})`);
        }
      });

      await use(errors);

      // Teardown: attach the collected errors to the report, if there are any.
      if (errors.length > 0) {
        await testInfo.attach('browser console errors', {
          body: errors.join('\n'), // one error per line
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
