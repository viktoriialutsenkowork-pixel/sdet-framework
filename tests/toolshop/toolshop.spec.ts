import { test, expect } from '@playwright/test';
import { HomePage, type SortOption } from '../../src/toolshop/home-page.js';
import { expectOnlyProductsMatching } from '../../src/toolshop/assertions.js';

type SortDirection = 'asc' | 'desc';
type SortOptionCase = {
  sortOption: SortOption;
  direction: SortDirection;
};
const SORT_OPTION_CASES: SortOptionCase[] = [
  { sortOption: 'Price (High - Low)', direction: 'desc' },
  { sortOption: 'Price (Low - High)', direction: 'asc' },
];

test.describe('Toolshop', () => {
  let homePage: HomePage;

  test.beforeEach('open app', async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.goto();
  });

  //test is selected for smoke as it is quick and check main functionality, search of the products in application
  test('shows matching products when searching by name', { tag: '@smoke' }, async () => {
    const searchWord = 'pliers';

    await homePage.searchFor(searchWord);
    await expectOnlyProductsMatching(homePage, searchWord);
  });

  test('shows only hammers when the Hammer filter is applied', async () => {
    const categoryName = 'Hammer';
    await homePage.selectCategory(categoryName);
    await expect(homePage.categoryCheckbox(categoryName)).toBeChecked();

    // Every product in the Hammer category has "hammer" in its name (any case,
    // sometimes inside a word like "Sledgehammer"), so a name check is meaningful.
    // The list must also be non-empty: "every" is true for an empty list.
    await expectOnlyProductsMatching(homePage, categoryName);
  });

  test('shows 1 in the cart icon after adding a product', async () => {
    const searchWord = 'Bolt Cutters';
    await expect(homePage.header.cartQuantity).toBeHidden();
    await homePage.searchFor(searchWord);

    const productPage = await homePage.openProduct(searchWord);
    await productPage.addToCart();
    await expect(productPage.header.cartQuantity).toHaveText('1');
  });

  for (const sortCase of SORT_OPTION_CASES) {
    test(`'${sortCase.sortOption}' sorts products by price`, async () => {
      await homePage.sortBy(sortCase.sortOption);
      // The default product order is not sorted by price, so this can only pass
      // after sorting has been applied.
      await expect
        .poll(async () => {
          const prices = await homePage.getProductPrices();
          return {
            hasPrices: prices.length > 0,
            invalidPrices: prices.filter((price) => Number.isNaN(price)),
            outOfOrderPrices: prices.flatMap((price, i) => {
              if (i === 0) return [];
              const prev = prices[i - 1]!;
              const inOrder = sortCase.direction === 'asc' ? prev <= price : prev >= price;
              return inOrder ? [] : [`${prev} -> ${price}`];
            }),
          };
        })
        .toEqual({ hasPrices: true, invalidPrices: [], outOfOrderPrices: [] });
    });
  }
});
