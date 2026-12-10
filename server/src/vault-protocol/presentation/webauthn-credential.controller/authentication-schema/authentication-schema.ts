import { z } from 'zod';

import { contextSchema } from '@vault-protocol/presentation/webauthn-credential.controller/context-schema';

export const authenticationSchema = contextSchema
  .extend({
    challenge: z.string().min(16).max(128),
    assertion: z
      .object({
        id: z.string().min(1).max(1024),
        rawId: z.string().min(1).max(16_384),
        type: z.literal('public-key'),
        response: z
          .object({
            clientDataJSON: z.string().min(1).max(16_384),
            authenticatorData: z.string().min(1).max(16_384),
            signature: z.string().min(1).max(16_384),
            userHandle: z.string().max(16_384).optional(),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();
