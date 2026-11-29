import { expect, type Locator, type Page } from '@playwright/test';
import { Header } from './components/header.js';

// Locators (fixed and parameterized) are readonly fields; actions are methods.
export class ProductPage {
  readonly productTitle: (title: string) => Locator;
  readonly addToCartButton: Locator;
  readonly header: Header;

  constructor(private readonly page: Page) {
    this.productTitle = (title: string) => page.getByRole('heading', { level: 1, name: title });
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.header = new Header(page);
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async waitUntilLoaded(name: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/product\//);
    await expect(this.productTitle(name)).toBeVisible();
  }
}
