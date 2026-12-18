import { assertDefined } from '../../utils/assert-defined.js';

export function getCredentials(): { email: string; password: string } {
  const email = process.env.TOOLSHOP_EMAIL;
  assertDefined(email, 'TOOLSHOP_EMAIL environment variable is not set');
  const password = process.env.TOOLSHOP_PASSWORD;
  assertDefined(password, 'TOOLSHOP_PASSWORD environment variable is not set');
  return { email, password };
}
