import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import { writeSyncMetadata } from '#shared/adapters/persistence/sync-metadata/write-metadata';

export const resetPersistenceSyncMetadataForRotation = (): void => {
  const metadata = persistenceSyncMetadataState.getMetadata();
  writeSyncMetadata({
    observedRevision: undefined,
    lastSuccessfulSyncRevision: undefined,
    lastSuccessfulSyncAt: undefined,
    isDirty: true,
    mutationVersion: metadata.mutationVersion + 1,
  });
};
