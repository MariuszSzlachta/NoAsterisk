import { z } from 'zod';

export const finalizeSchema = z
  .object({
    challenge: z.string().min(1).max(128),
    deviceId: z.string().min(1).max(128),
    vaultId: z.uuid(),
    keyId: z.string().min(1).max(128),
    deviceEnvelope: z.string().min(2).max(20_000),
    signingPublicKey: z.string().min(2).max(10_000),
    passkeyEnvelope: z.string().min(2).max(20_000).optional(),
    trustedDeviceProof: z.string().min(2).max(64_000).optional(),
  })
  .strict();
