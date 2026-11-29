import { expect, type Response } from '@playwright/test';

export async function expectOkResponse(responsePromise: Promise<Response>): Promise<void> {
  const response = await responsePromise;
  expect(response.status(), `${response.request().method()} ${response.url()}`).toBe(200);
}

export function parsePrice(text: string): number {
  return Number(text.trim().replace('$', ''));
}
