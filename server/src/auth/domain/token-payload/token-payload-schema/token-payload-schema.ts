import { z } from 'zod';

export const tokenPayloadSchema = z
  .object({
    iat: z.number().int().nonnegative().optional(),
    exp: z.number().int().nonnegative().optional(),
    sub: z.string().min(1),
    workspaceId: z.string().min(1),
    role: z.string().min(1),
    tokenVersion: z.number().int(),
    authTime: z.number().int().optional(),
    amr: z.enum(['password', 'webauthn']).optional(),
    vaultUnlockGrant: z.string().optional(),
  })
  .strict();
