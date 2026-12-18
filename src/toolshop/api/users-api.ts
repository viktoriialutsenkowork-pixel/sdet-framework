import type { APIRequestContext, APIResponse } from '@playwright/test';

export class UsersApi {
  constructor(private readonly request: APIRequestContext) {}

  getMe(): Promise<APIResponse> {
    return this.request.get('/users/me');
  }
}
