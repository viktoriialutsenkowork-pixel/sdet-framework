import type { Locator, Page } from '@playwright/test';

// Locators (fixed and parameterized) are readonly fields; actions are methods.
export class Header {
  readonly cartQuantity: Locator;

  constructor(page: Page) {
    const root = page
      .getByRole('navigation')
      .filter({ has: page.getByRole('link', { name: 'Home' }) });
    this.cartQuantity = root.getByTestId('cart-quantity');
  }
}
