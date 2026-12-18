import type { APIRequestContext, APIResponse } from '@playwright/test';

export class AuthApi {
  constructor(private readonly request: APIRequestContext) {}

  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post('/users/login', { data: { email, password } });
  }
}
