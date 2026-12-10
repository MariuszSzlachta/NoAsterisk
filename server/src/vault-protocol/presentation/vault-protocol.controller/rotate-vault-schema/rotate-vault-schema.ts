import { z } from 'zod';

export const rotateVaultSchema = z
  .object({
    vaultId: z.string().min(1).max(128),
    deviceId: z.string().min(1).max(128),
    currentKeyId: z.string().min(1).max(128),
    nextKeyId: z.string().min(1).max(128),
    envelopePurpose: z.enum(['device-wrap', 'passkey-wrap']),
    envelope: z
      .string()
      .min(1)
      .max(128 * 1024),
    passkeyEnvelope: z
      .string()
      .min(1)
      .max(128 * 1024)
      .optional(),
    recoveryConfirmed: z.literal(true),
    idempotencyKey: z.string().min(1).max(128),
  })
  .strict();
