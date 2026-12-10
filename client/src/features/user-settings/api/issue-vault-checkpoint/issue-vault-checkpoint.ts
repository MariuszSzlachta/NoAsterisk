import { VAULT_NETWORK_TIMEOUT_MS } from '#features/user-settings/api/constants/vault-network-timeout';
import { openRemoteVaultSnapshot } from '#features/user-settings/api/open-remote-vault-snapshot';
import { isRemoteAtHighWater } from '#features/user-settings/api/synchronize-vault/is-remote-at-high-water';
import { createVaultRestorePlan } from '#features/user-settings/model/create-vault-restore-plan';
import { parseVaultPayload } from '#features/user-settings/model/parse-vault-payload';
import type {
  VaultCheckpointRequest,
  VaultCheckpointResponse,
} from '#features/user-settings/model/vault-checkpoint-qr';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';
import { createVaultAbortScope } from '#shared/adapters/persistence/session/create-vault-abort-scope';
import { syncSnapshotApi } from '#shared/api/vault-protocol/sync-snapshot-api';
import { vaultDevices } from '#shared/api/vault-protocol/vault-devices';

export const issueVaultCheckpoint = async (
  request: VaultCheckpointRequest,
  assertCeremonyCurrent: () => void,
): Promise<VaultCheckpointResponse> => {
  assertCeremonyCurrent();
  const material = encryptedPersistence.requireVaultSyncMaterial();
  const context = material.context;
  if (
    request.accountId !== context.accountId ||
    request.workspaceId !== context.workspaceId ||
    request.vaultId !== context.vaultId ||
    request.keyId !== context.keyId ||
    request.destinationDeviceId === context.deviceId
  ) {
    throw new Error('Vault checkpoint request is out of scope');
  }

  const scope = createVaultAbortScope(
    encryptedPersistence,
    VAULT_NETWORK_TIMEOUT_MS,
  );
  try {
    const assertCurrent = (): void => {
      assertCeremonyCurrent();
      scope.assertCurrent();
    };
    const devices = await vaultDevices.list(scope.signal);
    assertCurrent();
    const enrolledDeviceIds = new Set(
      devices
        .filter(
          (device) =>
            device.vaultId === context.vaultId &&
            device.keyId === context.keyId &&
            (device.status === 'active' || device.status === 'high-security') &&
            device.revokedAt === undefined,
        )
        .map((device) => device.deviceId),
    );
    if (
      !enrolledDeviceIds.has(context.deviceId) ||
      !enrolledDeviceIds.has(request.destinationDeviceId)
    ) {
      throw new Error('Vault checkpoint devices must be enrolled');
    }

    const remote = await syncSnapshotApi.get(context.vaultId, scope.signal);
    assertCurrent();
    const snapshot = remote.snapshot;
    const metadata = persistenceSyncMetadata.get();
    if (
      remote.status !== 'available' ||
      snapshot === undefined ||
      !isRemoteAtHighWater(snapshot, metadata)
    ) {
      throw new Error('Remote snapshot has not been verified by this device');
    }

    const plaintext = await openRemoteVaultSnapshot(
      snapshot,
      material,
      metadata,
      assertCurrent,
    );
    if (createVaultRestorePlan(parseVaultPayload(plaintext)) === undefined) {
      throw new Error('Remote vault payload failed validation');
    }

    if (!isRemoteAtHighWater(snapshot, persistenceSyncMetadata.get())) {
      throw new Error('Vault checkpoint changed');
    }

    return {
      ...request,
      kind: 'vault-checkpoint-response',
      revision: snapshot.revision,
      envelopeHash: snapshot.envelopeHash,
    };
  } finally {
    scope.dispose();
  }
};
