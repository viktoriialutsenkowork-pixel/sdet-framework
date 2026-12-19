import { test, expect } from '../../src/toolshop/api/fixtures.js';
import { AuthApi } from '../../src/toolshop/api/auth-api.js';
import { getCredentials } from '../../src/toolshop/api/credentials.js';
import type { LoginErrorResponse } from '../../src/toolshop/api/types.js';

test.describe('Auth API', () => {
  test('logging in with a wrong password is refused', async ({ request }) => {
    const authApi = new AuthApi(request);
    const response = await authApi.login(getCredentials().email, 'wrong_password');
    expect(response.status(), await response.text()).toBe(401);
    const body = (await response.json()) as LoginErrorResponse;
    expect(body).toMatchObject({ error: 'Unauthorized' });
    expect(body).not.toHaveProperty('access_token');
  });
});
