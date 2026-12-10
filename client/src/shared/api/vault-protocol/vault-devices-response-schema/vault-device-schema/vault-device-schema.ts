import { z } from 'zod';

export const vaultDeviceSchema = z
  .object({
    deviceId: z.string(),
    vaultId: z.string(),
    keyId: z.string(),
    status: z.enum(['active', 'high-security', 'revoked']),
    createdAt: z.string(),
    lastSeenAt: z.string(),
    signingPublicKey: z.string().optional(),
    revokedAt: z.string().optional(),
  })
  .strict();
