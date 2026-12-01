import { vaultOperationQueue } from '#model/vault/lib/vault-operation-queue';

import { VAULT_NETWORK_TIMEOUT_MS } from '#features/user-settings/api/constants/vault-network-timeout';
import { isRemoteAtHighWater } from '#features/user-settings/api/synchronize-vault/is-remote-at-high-water';
import { mapCreatedSnapshot } from '#features/user-settings/api/synchronize-vault/map-created-snapshot';
import type {
  RemoteVaultSnapshot,
  VaultSyncOptions,
  VaultSyncResult,
} from '#features/user-settings/api/synchronize-vault/types';
import { verifyRemoteSnapshot } from '#features/user-settings/api/synchronize-vault/verify-remote-snapshot';
import { buildVaultRecords } from '#features/user-settings/model/build-vault-records';
import { createValidatedVaultPayload } from '#features/user-settings/model/create-validated-vault-payload';
import { requiresVaultCheckpoint } from '#features/user-settings/model/requires-vault-checkpoint';
import { serializeVaultPayload } from '#features/user-settings/model/vault-payload';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';
import { assertVaultSessionCurrent } from '#shared/adapters/persistence/session/assert-vault-session-current';
import type { VaultSessionContext } from '#shared/adapters/persistence/session/assert-vault-session-current/types';
import { createVaultAbortScope } from '#shared/adapters/persistence/session/create-vault-abort-scope';
import { opaqueSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot';
import { ApiError } from '#shared/api';
import { syncSnapshotApi } from '#shared/api/vault-protocol/sync-snapshot-api';

interface PendingUpload {
  readonly generation: number;
  readonly context: VaultSessionContext;
  readonly observedRevision: number | undefined;
  readonly highWaterEnvelopeHash: string | undefined;
  readonly snapshot: RemoteVaultSnapshot;
  readonly mutationVersion: number;
}

let pendingUpload: PendingUpload | undefined;
let unsubscribePendingUpload: (() => void) | undefined;

const clearPendingUpload = (): void => {
  pendingUpload = undefined;
  unsubscribePendingUpload?.();
  unsubscribePendingUpload = undefined;
};

const acknowledgeUpload = (
  upload: PendingUpload,
  assertCurrent: () => void,
): VaultSyncResult => {
  assertCurrent();
  const { snapshot, mutationVersion } = upload;
  persistenceSyncMetadata.markSynced(
    snapshot.revision,
    snapshot.createdAt,
    snapshot.envelopeHash,
    mutationVersion,
  );
  clearPendingUpload();
  return { status: 'saved', snapshot };
};

export const synchronizeVault = async (
  options: VaultSyncOptions = {},
): Promise<VaultSyncResult> => {
  const material = encryptedPersistence.requireVaultSyncMaterial();
  const generation = encryptedPersistence.getGeneration();
  return vaultOperationQueue(async (): Promise<VaultSyncResult> => {
    assertVaultSessionCurrent(
      encryptedPersistence,
      generation,
      material.context,
    );
    const scope = createVaultAbortScope(
      encryptedPersistence,
      VAULT_NETWORK_TIMEOUT_MS,
    );
    const metadata = persistenceSyncMetadata.get();
    if (
      pendingUpload !== undefined &&
      (!metadata.isDirty ||
        pendingUpload.generation !== generation ||
        pendingUpload.observedRevision !== metadata.observedRevision ||
        pendingUpload.highWaterEnvelopeHash !== metadata.highWaterEnvelopeHash)
    )
      clearPendingUpload();
    try {
      const response = await syncSnapshotApi.get(
        material.context.vaultId,
        scope.signal,
      );
      scope.assertCurrent();
      const remote =
        response.status === 'available' ? response.snapshot : undefined;
      const force = options.force === true;
      let upload = pendingUpload;
      if (upload !== undefined)
        assertVaultSessionCurrent(
          encryptedPersistence,
          generation,
          upload.context,
        );

      const verifiesAcceptedUpload = async (
        attempt: PendingUpload,
        accepted: RemoteVaultSnapshot | undefined,
      ): Promise<boolean> => {
        if (
          accepted === undefined ||
          accepted.revision !== attempt.snapshot.revision ||
          accepted.envelopeHash !== attempt.snapshot.envelopeHash
        )
          return false;
        await verifyRemoteSnapshot(
          accepted,
          material,
          false,
          {
            observedRevision: attempt.snapshot.revision,
            highWaterEnvelopeHash: attempt.snapshot.envelopeHash,
          },
          scope.assertCurrent,
        );
        return true;
      };
      if (
        upload !== undefined &&
        (await verifiesAcceptedUpload(upload, remote))
      )
        return acknowledgeUpload(upload, scope.assertCurrent);

      const baseRevision = remote?.revision ?? metadata.observedRevision ?? 0;
      const previousEnvelopeHash =
        remote?.envelopeHash ?? metadata.highWaterEnvelopeHash ?? '';
      const canRetry =
        upload !== undefined &&
        upload.snapshot.revision === baseRevision + 1 &&
        upload.snapshot.previousEnvelopeHash === previousEnvelopeHash &&
        (remote !== undefined || baseRevision === 0);
      if (!canRetry) {
        clearPendingUpload();
        upload = undefined;
      }

      if (remote !== undefined) {
        if (
          requiresVaultCheckpoint(
            remote.revision,
            metadata.observedRevision,
            metadata.highWaterEnvelopeHash,
          )
        )
          return { status: 'recovery-required', snapshot: remote };
        if (!force && !canRetry && !isRemoteAtHighWater(remote, metadata))
          return { status: 'conflict', snapshot: remote };
        await verifyRemoteSnapshot(
          remote,
          material,
          force || canRetry,
          metadata,
          scope.assertCurrent,
        );
      }

      if (!metadata.isDirty)
        return {
          status: 'noop',
          ...(remote === undefined ? {} : { snapshot: remote }),
        };

      if (baseRevision > 0 && previousEnvelopeHash.length === 0)
        throw new Error('Sync high-water mark is missing');

      if (upload === undefined) {
        const payload = createValidatedVaultPayload(buildVaultRecords());
        const mutationVersion = persistenceSyncMetadata.get().mutationVersion;
        const created = await opaqueSyncSnapshot.create({
          plaintext: serializeVaultPayload(payload),
          context: material.context,
          revision: baseRevision + 1,
          previousEnvelopeHash,
          signingKey: material.signingKey,
          syncKey: material.syncKey,
        });
        scope.assertCurrent();
        const snapshot = await mapCreatedSnapshot(material, created);
        scope.assertCurrent();
        upload = {
          generation,
          context: material.context,
          observedRevision: metadata.observedRevision,
          highWaterEnvelopeHash: metadata.highWaterEnvelopeHash,
          snapshot,
          mutationVersion,
        };
        // Keep the exact encrypted upload in memory for retries within this session.
        pendingUpload = upload;
        const unsubscribeSession = encryptedPersistence.subscribe(() => {
          if (
            !encryptedPersistence.isUnlocked() ||
            encryptedPersistence.getGeneration() !== generation
          )
            clearPendingUpload();
        });
        const unsubscribeMetadata = persistenceSyncMetadata.subscribe(() => {
          const current = persistenceSyncMetadata.get();
          if (
            !current.isDirty ||
            current.observedRevision !== metadata.observedRevision ||
            current.highWaterEnvelopeHash !== metadata.highWaterEnvelopeHash
          )
            clearPendingUpload();
        });
        unsubscribePendingUpload = (): void => {
          unsubscribeSession();
          unsubscribeMetadata();
        };
      }
      const nextSnapshot = upload.snapshot;
      try {
        const saved = await syncSnapshotApi.put(
          nextSnapshot,
          baseRevision,
          scope.signal,
        );
        scope.assertCurrent();
        if (
          saved.revision !== nextSnapshot.revision ||
          saved.envelopeHash !== nextSnapshot.envelopeHash
        )
          throw new Error(
            'Sync acknowledgement does not match the uploaded snapshot',
          );
        return acknowledgeUpload(upload, scope.assertCurrent);
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
          const current = await syncSnapshotApi.get(
            material.context.vaultId,
            scope.signal,
          );
          scope.assertCurrent();
          if (await verifiesAcceptedUpload(upload, current.snapshot))
            return acknowledgeUpload(upload, scope.assertCurrent);
          clearPendingUpload();
          return { status: 'conflict', snapshot: current.snapshot };
        }
        if (error instanceof ApiError && error.status < 500)
          clearPendingUpload();
        throw error;
      }
    } finally {
      scope.dispose();
    }
  });
};
