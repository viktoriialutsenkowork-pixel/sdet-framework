import { expect, type APIRequest } from '@playwright/test';
import { getCredentials, type Role } from './credentials.js';
import { TOOLSHOP_API_URL } from '../urls.js';
import { AuthApi } from './auth-api.js';
import type { LoginResponse } from './types.js';

export async function getToken(apiRequest: APIRequest, role: Role): Promise<string> {
  const { email, password } = getCredentials(role);
  const apiContext = await apiRequest.newContext({ baseURL: TOOLSHOP_API_URL });
  const authApi = new AuthApi(apiContext);
  const response = await authApi.login(email, password);
  expect(response.status(), `login through the API as ${role}`).toBe(200);
  const { access_token } = (await response.json()) as LoginResponse;
  await apiContext.dispose();
  return access_token;
}
