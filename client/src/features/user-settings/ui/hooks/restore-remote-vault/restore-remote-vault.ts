import { vaultOperationQueue } from '#model/vault/lib/vault-operation-queue';

import { VAULT_NETWORK_TIMEOUT_MS } from '#features/user-settings/api/constants/vault-network-timeout';
import { openRemoteVaultSnapshot } from '#features/user-settings/api/open-remote-vault-snapshot';
import { parseVaultPayload } from '#features/user-settings/model/parse-vault-payload';
import { requiresVaultCheckpoint } from '#features/user-settings/model/requires-vault-checkpoint';
import { isVaultCheckpointResponseFor } from '#features/user-settings/model/vault-checkpoint-qr';
import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import { captureVaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope';
import type { VaultCheckpointRestore } from '#features/user-settings/ui/hooks/restore-remote-vault/types';
import { restoreVaultPayload } from '#features/user-settings/ui/hooks/restore-vault-payload';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';
import { createVaultAbortScope } from '#shared/adapters/persistence/session/create-vault-abort-scope';
import { syncSnapshotApi } from '#shared/api/vault-protocol/sync-snapshot-api';

export const restoreRemoteVault = async (
  collections: VaultCollectionBridge,
  recovery?: VaultCheckpointRestore,
): Promise<void> => {
  const restoreScope = recovery?.scope ?? captureVaultRestoreScope(collections);
  return vaultOperationQueue(async () => {
    restoreScope.assertCurrent();
    const networkScope = createVaultAbortScope(
      encryptedPersistence,
      VAULT_NETWORK_TIMEOUT_MS,
    );
    try {
      const assertCurrent = (): void => {
        networkScope.assertCurrent();
        restoreScope.assertCurrent();
      };
      const material = encryptedPersistence.requireVaultSyncMaterial();
      const context = material.context;
      const response = await syncSnapshotApi.get(
        context.vaultId,
        networkScope.signal,
      );
      assertCurrent();
      const snapshot = response.snapshot;
      if (response.status !== 'available' || snapshot === undefined) {
        throw new Error('No remote snapshot');
      }

      const metadata = persistenceSyncMetadata.get();
      const needsCheckpoint = requiresVaultCheckpoint(
        snapshot.revision,
        metadata.observedRevision,
        metadata.highWaterEnvelopeHash,
      );
      if (needsCheckpoint && recovery === undefined) {
        throw new Error('Vault checkpoint required');
      }

      if (recovery !== undefined) {
        const { request, response: checkpoint } = recovery;
        if (
          !needsCheckpoint ||
          (metadata.isDirty && !recovery.preservedLocalChanges) ||
          request.accountId !== context.accountId ||
          request.workspaceId !== context.workspaceId ||
          request.vaultId !== context.vaultId ||
          request.keyId !== context.keyId ||
          request.destinationDeviceId !== context.deviceId ||
          !isVaultCheckpointResponseFor(checkpoint, request) ||
          checkpoint.revision !== snapshot.revision ||
          checkpoint.envelopeHash !== snapshot.envelopeHash
        ) {
          throw new Error(
            'Vault checkpoint does not match the current snapshot and recovery request',
          );
        }
      }

      const plaintext = await openRemoteVaultSnapshot(
        snapshot,
        material,
        recovery === undefined
          ? metadata
          : {
              observedRevision: snapshot.revision,
              highWaterEnvelopeHash: recovery.response.envelopeHash,
            },
        assertCurrent,
      );
      await restoreVaultPayload(
        parseVaultPayload(plaintext),
        collections,
        { ...restoreScope, assertCurrent },
        {
          revision: snapshot.revision,
          createdAt: snapshot.createdAt,
          envelopeHash: snapshot.envelopeHash,
        },
      );
    } finally {
      networkScope.dispose();
    }
  });
};
