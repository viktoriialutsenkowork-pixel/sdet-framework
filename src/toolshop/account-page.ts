import { expect, type Locator, type Page } from '@playwright/test';
import { Header } from './components/header.js';

export class AccountPage {
  readonly heading: Locator;
  readonly header: Header;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'My account', level: 1 });
    this.header = new Header(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/account');
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/account/);
    await expect(this.heading).toBeVisible();
  }
}
