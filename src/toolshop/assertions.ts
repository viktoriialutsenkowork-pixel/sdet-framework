import { expect } from '@playwright/test';
import type { HomePage } from './home-page.js';

// Verifications (what a test checks) that are complex or reused live here.
// Page objects only contain actions and readiness waits.
export async function expectOnlyProductsMatching(homePage: HomePage, text: string): Promise<void> {
  await expect
    .poll(async () => {
      const names = (await homePage.productNames.allTextContents()).map((name) => name.trim());
      return {
        hasProducts: names.length > 0,
        nonMatchingNames: names.filter((name) => !name.toLowerCase().includes(text.toLowerCase())),
      };
    })
    .toEqual({ hasProducts: true, nonMatchingNames: [] });
}
