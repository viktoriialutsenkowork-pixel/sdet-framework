import { test, expect } from '../../src/toolshop/api/fixtures.js';
import type { Product, ProductPage, MessageErrorResponse } from '../../src/toolshop/api/types.js';
import { assertDefined } from '../../src/utils/assert-defined.js';

test.describe('Products API', () => {
  test('the product list returns the first page of products', async ({ productsApi }) => {
    const response = await productsApi.getProducts();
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

  test("a product's details match its entry in the product list", async ({ productsApi }) => {
    const productListResponse = await productsApi.getProducts();
    expect(productListResponse.status(), await productListResponse.text()).toBe(200);
    const productListBody = (await productListResponse.json()) as ProductPage;
    const firstProduct = productListBody.data[0];
    assertDefined(firstProduct, 'The product list is empty, so there is no product to check');
    const productByIdResponse = await productsApi.getProduct(firstProduct.id);
    expect(productByIdResponse.status(), await productByIdResponse.text()).toBe(200);
    const productByIdBody = (await productByIdResponse.json()) as Product;
    expect(productByIdBody).toMatchObject({
      id: firstProduct.id,
      name: firstProduct.name,
      price: firstProduct.price,
    });
  });

  test('an unknown product ID returns 404', async ({ productsApi }) => {
    const nonExistingValidId = '01AAAAAAAAAAAAAAAAAAAAAAAA';
    const response = await productsApi.getProduct(nonExistingValidId);
    expect(response.status(), await response.text()).toBe(404);
    const body = (await response.json()) as MessageErrorResponse;
    expect(body).toMatchObject({ message: 'Requested item not found' });
  });

  type SearchCase = { term: string; expectedInName: string };
  const SEARCH_CASES: SearchCase[] = [
    { term: 'pliers', expectedInName: 'pliers' },
    { term: 'PLIERS', expectedInName: 'pliers' },
    { term: 'plie', expectedInName: 'plie' },
  ];

  for (const searchCase of SEARCH_CASES) {
    test(`search for term "${searchCase.term}" returns matching products`, async ({
      productsApi,
    }) => {
      const response = await productsApi.searchProducts(searchCase.term);
      expect(response.status(), await response.text()).toBe(200);
      const productListBody = (await response.json()) as ProductPage;
      expect(productListBody.data.length).toBeGreaterThan(0);
      const nonMatching = productListBody.data
        .map((product) => product.name)
        .filter((name) => !name.toLowerCase().includes(searchCase.expectedInName));
      expect(nonMatching).toEqual([]);
    });
  }
});
