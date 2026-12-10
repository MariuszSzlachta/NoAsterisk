import { z } from 'zod';

export const enableSchema = z
  .object({
    vaultId: z.string().min(1).max(128),
    keyId: z.string().min(1).max(128),
    deviceId: z.string().min(1).max(128),
    passkeyEnvelope: z.string().min(2).max(20_000),
    recoveryConfirmed: z.literal(true),
  })
  .strict();
