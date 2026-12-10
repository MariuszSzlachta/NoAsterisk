import { z } from 'zod';

import { vaultCheckpointEnvelopeHashPattern } from '#features/user-settings/model/vault-checkpoint-qr/envelope-hash';

export const vaultCheckpointQrSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    version: z.literal(1),
    accountId: z.string().min(1).max(128),
    workspaceId: z.string().min(1).max(128),
    vaultId: z.string().min(1).max(128),
    keyId: z.string().min(1).max(128),
    destinationDeviceId: z.string().min(1).max(128),
    challenge: z.uuidv4(),
    kind: z.literal('vault-checkpoint-request'),
  }),
  z.strictObject({
    version: z.literal(1),
    accountId: z.string().min(1).max(128),
    workspaceId: z.string().min(1).max(128),
    vaultId: z.string().min(1).max(128),
    keyId: z.string().min(1).max(128),
    destinationDeviceId: z.string().min(1).max(128),
    challenge: z.uuidv4(),
    kind: z.literal('vault-checkpoint-response'),
    revision: z.int().positive(),
    envelopeHash: z.string().regex(vaultCheckpointEnvelopeHashPattern),
  }),
]);
