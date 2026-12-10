import type { PersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/types';

export const INITIAL_METADATA: PersistenceSyncMetadata = {
  observedRevision: undefined,
  lastSuccessfulSyncRevision: undefined,
  lastSuccessfulSyncAt: undefined,
  isDirty: false,
  mutationVersion: 0,
};
