import type { Page } from '@playwright/test';

export const CUSTOMER_STATE = 'playwright/.auth/customer.json';
export const ADMIN_STATE = 'playwright/.auth/admin.json';

export async function storeToken(page: Page, token: string): Promise<void> {
  await page.goto('/');
  await page.evaluate((token) => localStorage.setItem('auth-token', token), token);
}
