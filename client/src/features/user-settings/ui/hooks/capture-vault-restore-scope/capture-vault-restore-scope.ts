import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import { areVaultRecordsCurrent } from '#features/user-settings/ui/hooks/capture-vault-restore-scope/are-vault-records-current';
import type { VaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope/types';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';

export const captureVaultRestoreScope = (
  collections: Pick<VaultCollectionBridge, 'getRecords'>,
): VaultRestoreScope => {
  const generation = encryptedPersistence.getGeneration();
  const mutationVersion = persistenceSyncMetadata.get().mutationVersion;
  const observedRevision = persistenceSyncMetadata.get().observedRevision;
  const envelopeHash = persistenceSyncMetadata.get().highWaterEnvelopeHash;
  const records = collections.getRecords();
  return {
    generation,
    mutationVersion,
    assertCurrent: (): void => {
      if (
        !encryptedPersistence.isUnlocked() ||
        encryptedPersistence.getGeneration() !== generation ||
        persistenceSyncMetadata.get().mutationVersion !== mutationVersion ||
        persistenceSyncMetadata.get().observedRevision !== observedRevision ||
        persistenceSyncMetadata.get().highWaterEnvelopeHash !== envelopeHash ||
        !areVaultRecordsCurrent(collections.getRecords(), records)
      ) {
        throw new Error('Vault changed while preparing restore');
      }
    },
  };
};
