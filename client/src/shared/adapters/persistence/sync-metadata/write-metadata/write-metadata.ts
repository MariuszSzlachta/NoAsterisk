import { getSyncMetadataStorageKey } from '#shared/adapters/persistence/sync-metadata/get-storage-key';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import type { PersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/types';

export const writeSyncMetadata = (metadata: PersistenceSyncMetadata): void => {
  persistenceSyncMetadataState.setMetadata(metadata);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(
        getSyncMetadataStorageKey(persistenceSyncMetadataState.getNamespace()),
        JSON.stringify(metadata),
      );
    } catch {
      // In-memory metadata remains authoritative when storage is unavailable or quota-limited.
    }
  }

  persistenceSyncMetadataState.notify();
};
