import { test, expect } from '../../src/toolshop/fixtures.js';
import type { SortOption } from '../../src/toolshop/home-page.js';
import {
  expectOnlyProductsMatching,
  expectPricesSorted,
  type SortDirection,
} from '../../src/toolshop/assertions.js';

type SortOptionCase = {
  sortOption: SortOption;
  direction: SortDirection;
};
const SORT_OPTION_CASES: SortOptionCase[] = [
  { sortOption: 'Price (High - Low)', direction: 'desc' },
  { sortOption: 'Price (Low - High)', direction: 'asc' },
];

test.describe('Toolshop', () => {
  test(
    'shows matching products when searching by name',
    { tag: '@smoke' },
    async ({ homePage }) => {
      const searchWord = 'pliers';

      await homePage.searchFor(searchWord);
      await expectOnlyProductsMatching(homePage, searchWord);
    },
  );

  test('shows only hammers when the Hammer filter is applied', async ({ homePage }) => {
    const categoryName = 'Hammer';
    await homePage.selectCategory(categoryName);
    await expect(homePage.categoryCheckbox(categoryName)).toBeChecked();

    await expectOnlyProductsMatching(homePage, categoryName);
  });

  test('shows 1 in the cart icon after adding a product', async ({ homePage }) => {
    const searchWord = 'Bolt Cutters';
    await expect(homePage.header.cartQuantity).toBeHidden();
    await homePage.searchFor(searchWord);

    const productPage = await homePage.openProduct(searchWord);
    await productPage.addToCart();
    await expect(productPage.header.cartQuantity).toHaveText('1');
  });

  for (const sortCase of SORT_OPTION_CASES) {
    test(`'${sortCase.sortOption}' sorts products by price`, async ({ homePage }) => {
      await homePage.sortBy(sortCase.sortOption);
      await expectPricesSorted(homePage, sortCase.direction);
    });
  }
});
