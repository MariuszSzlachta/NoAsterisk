import { z } from 'zod';

export const challengeSchema = z
  .object({
    vaultId: z.string().min(1).max(128),
    deviceId: z.string().min(1).max(128),
    type: z.enum(['registration', 'authentication']),
  })
  .strict();
