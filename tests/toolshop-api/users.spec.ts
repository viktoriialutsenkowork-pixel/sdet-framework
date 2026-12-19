import { getCredentials } from '../../src/toolshop/api/credentials.js';
import { expect, test } from '../../src/toolshop/api/fixtures.js';
import type { MessageErrorResponse, User } from '../../src/toolshop/api/types.js';
import { UsersApi } from '../../src/toolshop/api/users-api.js';

test.describe('Users API', () => {
  test('the logged-in user can read their own profile', async ({ authedUsersApi }) => {
    const response = await authedUsersApi.getMe();
    expect(response.status(), await response.text()).toBe(200);
    const user = (await response.json()) as User;
    expect(user.email).toBe(getCredentials().email);
  });

  test('reading the profile without logging in is refused', async ({ request }) => {
    const usersApi = new UsersApi(request);
    const response = await usersApi.getMe();
    expect(response.status(), await response.text()).toBe(401);
    const body = (await response.json()) as MessageErrorResponse;
    expect(body).toMatchObject({ message: 'Unauthorized' });
  });
});
