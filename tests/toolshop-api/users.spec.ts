import { getCredentials } from '../../src/toolshop/api/credentials.js';
import { expect, test } from '../../src/toolshop/api/fixtures.js';
import type { User } from '../../src/toolshop/api/types.js';

test.describe('Users API', () => {
  test('the logged-in user can read their own profile', async ({ authedUsersApi }) => {
    const response = await authedUsersApi.getMe();
    expect(response.status(), await response.text()).toBe(200);
    const user = (await response.json()) as User;
    expect(user.email).toBe(getCredentials().email);
  });
});
