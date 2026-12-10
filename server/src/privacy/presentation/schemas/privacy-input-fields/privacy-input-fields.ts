import { z } from 'zod';
import { maxPostgresInteger } from '@privacy/presentation/schemas/privacy-input-fields/max-postgres-integer';
import { privacyInputDigestPattern } from '@privacy/presentation/schemas/privacy-input-fields/digest-pattern';
import { privacyInputReferencePattern } from '@privacy/presentation/schemas/privacy-input-fields/reference-pattern';

export const privacyInputFields = {
  ref: z.string().trim().min(1).max(128).regex(privacyInputReferencePattern),
  time: z.iso.datetime(),
  revision: z.number().int().positive().max(maxPostgresInteger),
  digest: z.string().regex(privacyInputDigestPattern),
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
