import type { Locator, Page } from '@playwright/test';

export class Header {
  readonly cartQuantity: Locator;
  readonly signInLink: Locator;
  readonly userMenu: Locator;

  constructor(page: Page) {
    const root = page
      .getByRole('navigation')
      .filter({ has: page.getByRole('link', { name: 'Home' }) });
    this.cartQuantity = root.getByTestId('cart-quantity');
    this.signInLink = root.getByRole('link', { name: 'Sign in' });
    this.userMenu = root.getByTestId('nav-menu');
  }
}
