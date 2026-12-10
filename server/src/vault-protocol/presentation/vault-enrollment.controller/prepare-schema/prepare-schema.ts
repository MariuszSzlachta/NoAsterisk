import { z } from 'zod';

export const prepareSchema = z
  .object({
    deviceId: z.string().min(1).max(128),
    vaultId: z.uuid().optional(),
    recoveryConfirmed: z.literal(true),
  })
  .strict();
