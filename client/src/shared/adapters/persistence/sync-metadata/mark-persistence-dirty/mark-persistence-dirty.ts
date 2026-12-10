import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import { writeSyncMetadata } from '#shared/adapters/persistence/sync-metadata/write-metadata';

export const markPersistenceSyncMetadataDirty = (): void => {
  const metadata = persistenceSyncMetadataState.getMetadata();
  writeSyncMetadata({
    ...metadata,
    isDirty: true,
    mutationVersion: metadata.mutationVersion + 1,
  });
};
