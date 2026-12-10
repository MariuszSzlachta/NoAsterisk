import { passkeyAssertionSchema } from '@vault-protocol/presentation/passkey-auth.controller/assertion-schema';
import { encodedFieldSchema } from '@vault-protocol/presentation/passkey-auth.controller/encoded-field-schema';
import { z } from 'zod';

export const passkeyVerifySchema = z
  .object({
    email: z.email(),
    challenge: encodedFieldSchema,
    assertion: passkeyAssertionSchema,
  })
  .strict();
