import { z } from 'zod';
import { syncSnapshotHashPattern } from '@vault-protocol/application/sync-snapshot-hash-pattern';

export const syncSnapshotSchema = z
  .object({
    vaultId: z.string().min(1).max(128),
    keyId: z.string().min(1).max(128),
    deviceId: z.string().min(1).max(128),
    revision: z.number().int().positive(),
    previousEnvelopeHash: z.string().regex(syncSnapshotHashPattern),
    envelopeHash: z.string().regex(syncSnapshotHashPattern),
    header: z.string().min(2).max(20_000),
    ciphertext: z.string().min(1).max(8_000_000),
    signature: z.string().min(1).max(4_000),
    signingPublicKey: z.string().min(2).max(4_000),
    createdAt: z.iso.datetime({ offset: true }),
  })
  .strict();
