import { test, expect } from '@playwright/test';

const API_URL = 'https://api.practicesoftwaretesting.com';
type Product = { id: string; name: string; price: number };
type ProductPage = { current_page: number; data: Product[] };

test('the product list returns the first page of products', async ({ request }) => {
  const response = await request.get(`${API_URL}/products`);
  expect(response.status()).toBe(200);
  const body = (await response.json()) as ProductPage;
  expect(body).toMatchObject({ current_page: 1 });
  expect(body.data.length).toBeGreaterThan(0);
  expect(body.data[0]).toEqual(
    expect.objectContaining({
      id: expect.any(String),
      name: expect.any(String),
      price: expect.any(Number),
    }),
  );
});
