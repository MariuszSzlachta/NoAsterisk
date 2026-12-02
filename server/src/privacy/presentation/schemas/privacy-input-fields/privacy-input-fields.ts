import { z } from 'zod';

const maxPostgresInteger = 2 ** 31 - 1;

export const privacyInputFields = {
  ref: z
    .string()
    .trim()
    .min(1)
    .max(128)
    .regex(/^[A-Za-z0-9][A-Za-z0-9._:/-]*$/),
  time: z.iso.datetime(),
  revision: z.number().int().positive().max(maxPostgresInteger),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
  explanation: z.string().trim().min(1).max(2000),
  source: z.enum([
    'Account',
    'Permissions',
    'Invitations',
    'Passkeys',
    'Devices',
    'Vault',
    'Logs',
    'Mail',
    'Copies',
  ]),
  externalSource: z.enum(['Logs', 'Mail', 'Copies']),
  decision: z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('Full') }),
    z.strictObject({
      kind: z.enum(['Partial', 'Refused']),
      reason: z.string().trim().min(1).max(2000),
    }),
  ]),
};
