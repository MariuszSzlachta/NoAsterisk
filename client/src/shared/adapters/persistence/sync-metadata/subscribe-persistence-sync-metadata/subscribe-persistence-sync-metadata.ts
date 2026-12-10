import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';

export const subscribePersistenceSyncMetadata = (
  listener: () => void,
): (() => void) => persistenceSyncMetadataState.subscribe(listener);
