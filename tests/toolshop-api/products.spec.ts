import { test, expect } from '@playwright/test';

const API_URL = 'https://api.practicesoftwaretesting.com';
type Product = { id: string; name: string; price: number };
type ProductPage = { current_page: number; data: Product[] };

function assertDefined<T>(value: T | undefined, message: string): asserts value is T {
  if (value === undefined) {
    throw new Error(message);
  }
}

test.describe('Products API', () => {
  test('the product list returns the first page of products', async ({ request }) => {
    const response = await request.get(`${API_URL}/products`);
    expect(response.status(), await response.text()).toBe(200);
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

  test("a product's details match its entry in the product list", async ({ request }) => {
    const productListResponse = await request.get(`${API_URL}/products`);
    expect(productListResponse.status(), await productListResponse.text()).toBe(200);
    const productListBody = (await productListResponse.json()) as ProductPage;
    const firstProduct = productListBody.data[0];
    assertDefined(firstProduct, 'The product list is empty, so there is no product to check');
    const productByIdResponse = await request.get(`${API_URL}/products/${firstProduct.id}`);
    expect(productByIdResponse.status(), await productByIdResponse.text()).toBe(200);
    const productByIdBody = (await productByIdResponse.json()) as Product;
    expect(productByIdBody).toMatchObject({
      id: firstProduct.id,
      name: firstProduct.name,
      price: firstProduct.price,
    });
  });
});
