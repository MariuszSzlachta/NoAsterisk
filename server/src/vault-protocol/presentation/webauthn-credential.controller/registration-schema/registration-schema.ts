import { z } from 'zod';

import { contextSchema } from '@vault-protocol/presentation/webauthn-credential.controller/context-schema';

export const registrationSchema = contextSchema
  .extend({
    challenge: z.string().min(16).max(128),
    credential: z
      .object({
        id: z.string().min(1).max(1024),
        rawId: z.string().min(1).max(16_384),
        type: z.literal('public-key'),
        response: z
          .object({
            clientDataJSON: z.string().min(1).max(16_384),
            attestationObject: z.string().min(1).max(16_384),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();
