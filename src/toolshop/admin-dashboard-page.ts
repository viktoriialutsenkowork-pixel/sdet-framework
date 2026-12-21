import { expect, type Locator, type Page } from '@playwright/test';

export class AdminDashboardPage {
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    this.heading = this.page.getByRole('heading', { name: 'Sales over the years', level: 1 });
  }

  async open(): Promise<void> {
    await this.page.goto('/admin/dashboard');
  }

  async goto(): Promise<void> {
    await this.open();
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/admin\/dashboard/);
    await expect(this.heading).toBeVisible();
  }
}
