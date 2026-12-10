import { encodedFieldSchema } from '@vault-protocol/presentation/passkey-auth.controller/encoded-field-schema';
import { passkeyAuthInputLimits } from '@vault-protocol/presentation/passkey-auth.controller/passkey-auth-input-limits';
import { z } from 'zod';

export const passkeyAssertionSchema = z
  .object({
    id: z.string().min(1).max(passkeyAuthInputLimits.credentialId),
    rawId: encodedFieldSchema,
    type: z.literal('public-key'),
    response: z
      .object({
        clientDataJSON: encodedFieldSchema,
        authenticatorData: encodedFieldSchema,
        signature: encodedFieldSchema,
        userHandle: encodedFieldSchema.optional(),
      })
      .strict(),
  })
  .strict();
