import { z } from 'zod';

export const sourceSchema = z.enum([
  'Account',
  'Permissions',
  'Invitations',
  'Passkeys',
  'Devices',
  'Vault',
  'Logs',
  'Mail',
  'Copies',
]);
