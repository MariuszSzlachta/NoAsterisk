import { z } from 'zod';

export const retainedSubjectDataSchema = z.array(
  z.strictObject({
    source: z.enum([
      'Account',
      'Permissions',
      'Invitations',
      'Passkeys',
      'Devices',
      'Vault',
    ]),
    outcome: z.enum(['Found', 'NoMatch']),
    values: z.array(z.record(z.string(), z.json())),
  }),
);
