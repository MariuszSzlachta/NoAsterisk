import { DEFAULT_SYNC_METADATA_NAMESPACE } from '#shared/adapters/persistence/sync-metadata/constants/default-namespace';
import { readSyncMetadata } from '#shared/adapters/persistence/sync-metadata/read-metadata';
import type { PersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/types';

// Namespace, cache and listeners are the adapter's in-memory persistence boundary.
// Keep namespace selection, cache hydration, storage writes and notifications ordered.
export const persistenceSyncMetadataState = (() => {
  let namespace = DEFAULT_SYNC_METADATA_NAMESPACE;
  let cachedMetadata = readSyncMetadata(namespace);
  const listeners = new Set<() => void>();

  return {
    getNamespace: (): string => namespace,
    selectNamespace: (nextNamespace: string): void => {
      namespace = nextNamespace;
      cachedMetadata = readSyncMetadata(namespace);
    },
    getMetadata: (): PersistenceSyncMetadata => cachedMetadata,
    setMetadata: (metadata: PersistenceSyncMetadata): void => {
      cachedMetadata = metadata;
    },
    subscribe: (listener: () => void): (() => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    notify: (): void => {
      listeners.forEach((listener) => {
        listener();
      });
    },
  };
})();
