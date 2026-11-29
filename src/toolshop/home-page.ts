import { expect, type Locator, type Page } from '@playwright/test';
import { expectOkResponse, parsePrice } from './utils.js';
import { ProductPage } from './product-page.js';

export type SortOption = 'Price (High - Low)' | 'Price (Low - High)';

// Locators (fixed and parameterized) are readonly fields; actions are methods.
export class HomePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchResultCount: Locator;
  readonly categoryCheckbox: (categoryName: string) => Locator;
  readonly productNames: Locator;
  // TODO: belongs to Header class, will be moved in cycle3
  readonly cartQuantity: Locator;
  readonly productPrices: Locator;
  readonly sortDropdown: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.searchResultCount = page.getByTestId('search-result-count'); //found by id as no role/label/placeholder can be used here
    this.categoryCheckbox = (categoryName: string) =>
      page.getByRole('checkbox', { name: categoryName });
    this.productNames = page.getByTestId('product-name');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.productPrices = page.getByTestId('product-price');
    this.sortDropdown = page.getByLabel('sort'); // the sort <select> has an accessible label "sort"
  }

  async goto(): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/products' && response.request().method() === 'QUERY',
    );
    await this.page.goto('/');
    await expectOkResponse(responsePromise);
  }

  async searchFor(searchWord: string): Promise<void> {
    await this.searchInput.fill(searchWord);
    const responsePromise = this.page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/products/search' &&
        response.request().method() === 'QUERY',
    );
    await this.searchButton.click();
    await expectOkResponse(responsePromise);
    await expect(this.searchResultCount).toContainText(`found for '${searchWord}'`);
  }

  async selectCategory(categoryName: string): Promise<void> {
    await this.categoryCheckbox(categoryName).check();
  }

  //if action causes page navigation then page check is done after this action and new page is returned
  async openProduct(name: string): Promise<ProductPage> {
    await this.productNames.filter({ hasText: name }).click();
    const productPage = new ProductPage(this.page);
    await productPage.waitUntilLoaded(name);
    return productPage;
  }

  async getProductPrices(): Promise<number[]> {
    const productPrices = await this.productPrices.allTextContents();
    return productPrices.map(parsePrice);
  }

  async sortBy(option: SortOption): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/products' &&
        response.request().method() === 'QUERY' &&
        response.request().postData()?.includes('"sort"') === true,
    );
    await this.sortDropdown.selectOption(option);
    await expectOkResponse(responsePromise);
  }
}
