import { openRemoteVaultSnapshot } from '#features/user-settings/api/open-remote-vault-snapshot';
import { isRemoteAtHighWater } from '#features/user-settings/api/synchronize-vault/is-remote-at-high-water';
import type {
  RemoteVaultSnapshot,
  VaultSyncHighWater,
} from '#features/user-settings/api/synchronize-vault/types';
import type { encryptedPersistence } from '#shared/adapters/persistence';

export const verifyRemoteSnapshot = async (
  remote: RemoteVaultSnapshot,
  material: ReturnType<typeof encryptedPersistence.requireVaultSyncMaterial>,
  shouldForce: boolean,
  metadata: VaultSyncHighWater,
  assertCurrent: () => void,
): Promise<void> => {
  if (!shouldForce && !isRemoteAtHighWater(remote, metadata)) {
    throw new Error(
      'Remote snapshot is newer or local high-water mark is missing',
    );
  }

  if (
    metadata.observedRevision !== undefined &&
    remote.revision < metadata.observedRevision
  ) {
    throw new Error('Remote snapshot rollback detected');
  }

  await openRemoteVaultSnapshot(
    remote,
    material,
    {
      observedRevision: metadata.observedRevision,
      highWaterEnvelopeHash: metadata.highWaterEnvelopeHash ?? '',
    },
    assertCurrent,
  );
};
