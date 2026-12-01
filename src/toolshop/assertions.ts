import { expect } from '@playwright/test';
import type { HomePage } from './home-page.js';
// Verifications (what a test checks) that are complex or reused live here.
// Page objects only contain actions and readiness waits.

export type SortDirection = 'asc' | 'desc';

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

export async function expectPricesSorted(
  homePage: HomePage,
  direction: SortDirection,
): Promise<void> {
  await expect
    .poll(async () => {
      const prices = await homePage.getProductPrices();
      return {
        hasPrices: prices.length > 0,
        invalidPrices: prices.filter((price) => Number.isNaN(price)),
        outOfOrderPrices: prices.flatMap((price, i) => {
          if (i === 0) return [];
          const prev = prices[i - 1]!;
          const inOrder = direction === 'asc' ? prev <= price : prev >= price;
          return inOrder ? [] : [`${prev} -> ${price}`];
        }),
      };
    })
    .toEqual({ hasPrices: true, invalidPrices: [], outOfOrderPrices: [] });
}
