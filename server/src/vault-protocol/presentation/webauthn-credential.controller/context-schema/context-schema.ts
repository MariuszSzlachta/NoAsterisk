import { z } from 'zod';

export const contextSchema = z
  .object({
    vaultId: z.string().min(1).max(128),
    deviceId: z.string().min(1).max(128),
  })
  .strict();
