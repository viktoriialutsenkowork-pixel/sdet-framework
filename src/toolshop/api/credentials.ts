import { assertDefined } from '../../utils/assert-defined.js';

export type Role = 'customer' | 'admin';

const ENV_NAMES: Record<Role, { email: string; password: string }> = {
  customer: { email: 'TOOLSHOP_EMAIL', password: 'TOOLSHOP_PASSWORD' },
  admin: { email: 'TOOLSHOP_ADMIN_EMAIL', password: 'TOOLSHOP_ADMIN_PASSWORD' },
};

export function getCredentials(role: Role = 'customer'): { email: string; password: string } {
  const names = ENV_NAMES[role];
  const email = process.env[names.email];
  assertDefined(email, `${names.email} environment variable is not set`);
  const password = process.env[names.password];
  assertDefined(password, `${names.password} environment variable is not set`);
  return { email, password };
}
