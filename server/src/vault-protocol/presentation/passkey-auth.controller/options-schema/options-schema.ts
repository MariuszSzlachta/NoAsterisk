import { passkeyAuthInputLimits } from '@vault-protocol/presentation/passkey-auth.controller/passkey-auth-input-limits';
import { z } from 'zod';

export const passkeyOptionsSchema = z
  .object({
    email: z.email(),
    deviceId: z.string().min(1).max(passkeyAuthInputLimits.deviceId).optional(),
  })
  .strict();
