// Toolshop helpers: navigation, search, sorting and response checks.
import { expect, type Page } from '@playwright/test';

//will stay in this file as it is expect so should be in test, but at the same time it is helper. will discuss it in cycle3
export async function expectOnlyProductsMatching(page: Page, text: string): Promise<void> {
  const productNames = page.getByTestId('product-name');
  await expect
    .poll(async () => {
      const names = (await productNames.allTextContents()).map((name) => name.trim());
      return {
        hasProducts: names.length > 0,
        nonMatchingNames: names.filter((name) => !name.toLowerCase().includes(text.toLowerCase())),
      };
    })
    .toEqual({ hasProducts: true, nonMatchingNames: [] });
}
