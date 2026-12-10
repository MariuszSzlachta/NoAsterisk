import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import type { PersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/types';

export const getPersistenceSyncMetadata = (): PersistenceSyncMetadata =>
  persistenceSyncMetadataState.getMetadata();
