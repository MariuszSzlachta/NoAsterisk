import { getPersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/get-persistence-sync-metadata';
import { markPersistenceSyncMetadataDirty } from '#shared/adapters/persistence/sync-metadata/mark-persistence-dirty';
import { markPersistenceSyncMetadataSynced } from '#shared/adapters/persistence/sync-metadata/mark-persistence-synced';
import { rememberPersistenceSyncRevision } from '#shared/adapters/persistence/sync-metadata/remember-persistence-revision';
import { resetPersistenceSyncMetadataForRotation } from '#shared/adapters/persistence/sync-metadata/reset-persistence-for-rotation';
import { setPersistenceSyncMetadataNamespace } from '#shared/adapters/persistence/sync-metadata/set-persistence-sync-metadata-namespace';
import { subscribePersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/subscribe-persistence-sync-metadata';
import type { PersistenceSyncMetadataService } from '#shared/adapters/persistence/sync-metadata/types';

export const persistenceSyncMetadata: PersistenceSyncMetadataService = {
  setNamespace: setPersistenceSyncMetadataNamespace,
  get: getPersistenceSyncMetadata,
  subscribe: subscribePersistenceSyncMetadata,
  markDirty: markPersistenceSyncMetadataDirty,
  markSynced: markPersistenceSyncMetadataSynced,
  rememberRevision: rememberPersistenceSyncRevision,
  resetForRotation: resetPersistenceSyncMetadataForRotation,
};
