import { z } from 'zod';

export const confirmationSchema = z
  .object({
    challenge: z.string().min(1).max(128),
    deviceId: z.string().min(1).max(128),
    vaultId: z.uuid(),
    keyId: z.string().min(1).max(128),
  })
  .strict();
