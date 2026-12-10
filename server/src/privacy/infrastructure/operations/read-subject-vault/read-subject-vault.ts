import { and, asc, eq, lte } from 'drizzle-orm';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import {
  vaultDevices,
  vaultKeysets,
  vaultRotations,
  vaults,
  vaultSyncSnapshots,
} from '@shared/infrastructure/database/schema';
import type { SubjectReadScope } from '@privacy/infrastructure/repositories/postgres-subject-data/types';
import { readSubjectVaultOperations } from '@privacy/infrastructure/operations/read-subject-vault-operations';

export const readSubjectVault = async (
  db: DrizzleDatabase,
  scope: SubjectReadScope,
): Promise<readonly object[]> => {
  const [snapshots, rotations, operations] = await Promise.all([
    db
      .select({
        snapshotId: vaultSyncSnapshots.id,
        vaultId: vaults.id,
        deviceId: vaultDevices.deviceId,
        keyId: vaultSyncSnapshots.keyId,
        revision: vaultSyncSnapshots.revision,
        envelopeHash: vaultSyncSnapshots.envelopeHash,
        previousEnvelopeHash: vaultSyncSnapshots.previousEnvelopeHash,
        signature: vaultSyncSnapshots.signature,
        signingPublicKey: vaultDevices.signingPublicKey,
        createdAt: vaultSyncSnapshots.createdAt,
      })
      .from(vaultSyncSnapshots)
      .innerJoin(vaults, eq(vaults.id, vaultSyncSnapshots.vaultId))
      .innerJoin(vaultDevices, eq(vaultDevices.id, vaultSyncSnapshots.deviceId))
      .innerJoin(
        vaultKeysets,
        and(
          eq(vaultKeysets.id, vaultDevices.keysetId),
          eq(vaultKeysets.vaultId, vaults.id),
        ),
      )
      .where(
        and(
          eq(vaultDevices.userId, scope.userId),
          eq(vaults.workspaceId, scope.workspaceId),
          lte(vaultSyncSnapshots.createdAt, scope.cutoff),
        ),
      )
      .orderBy(asc(vaultSyncSnapshots.revision)),
    db
      .select({
        rotationId: vaultRotations.id,
        vaultId: vaultRotations.vaultId,
        currentKeyId: vaultRotations.currentKeyId,
        nextKeyId: vaultRotations.nextKeyId,
        protocolVersion: vaultRotations.protocolVersion,
        cryptoSuite: vaultRotations.cryptoSuite,
        createdAt: vaultRotations.createdAt,
      })
      .from(vaultRotations)
      .innerJoin(vaults, eq(vaults.id, vaultRotations.vaultId))
      .where(
        and(
          eq(vaultRotations.userId, scope.userId),
          eq(vaults.workspaceId, scope.workspaceId),
          lte(vaultRotations.createdAt, scope.cutoff),
        ),
      )
      .orderBy(asc(vaultRotations.id)),
    readSubjectVaultOperations(db, scope),
  ]);
  if (snapshots.length + rotations.length + operations.length === 0) {
    return [];
  }

  return [{ snapshots, rotations, operations }];
};
