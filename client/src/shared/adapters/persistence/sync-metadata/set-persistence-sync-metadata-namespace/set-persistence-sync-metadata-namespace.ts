import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';

export const setPersistenceSyncMetadataNamespace = (
  nextNamespace: string,
): void => {
  persistenceSyncMetadataState.selectNamespace(nextNamespace);
  persistenceSyncMetadataState.notify();
};
