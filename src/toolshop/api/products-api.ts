import type { APIRequestContext, APIResponse } from '@playwright/test';

export class ProductsApi {
  constructor(private readonly request: APIRequestContext) {}

  getProducts(): Promise<APIResponse> {
    return this.request.get('/products');
  }

  getProduct(id: string): Promise<APIResponse> {
    return this.request.get(`/products/${id}`);
  }

  searchProducts(query: string): Promise<APIResponse> {
    return this.request.get('/products/search', { params: { q: query } });
  }
}
