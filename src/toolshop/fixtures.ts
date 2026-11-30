import { test as base } from '@playwright/test';
import { HomePage } from './home-page.js';

type ToolshopFixtures = {
  homePage: HomePage;
  consoleErrors: string[];
};

export const test = base.extend<ToolshopFixtures>({
  // homePage: the Toolshop home page, already opened, with the initial product list loaded.
  // Navigates here because every Toolshop test starts on the home page.
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await use(homePage);
  },
  // consoleErrors: collects every browser console error during a test, with its source URL,
// and attaches them to the test report. Report-only (does not fail the test): the app logs
// expected 401s for guests (/users/me); switch to failing with an allow-list once the baseline is known.
// AUTOMATIC: runs for every Toolshop test, even though no test asks for it.
  consoleErrors: [
    async ({ page }, use, testInfo) => {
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
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
