import { describe, expect, it } from 'vitest';

import { markPersistenceSyncMetadataSynced } from '#shared/adapters/persistence/sync-metadata/mark-persistence-synced';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';

describe('markPersistenceSyncMetadataSynced', () => {
  it('records the successful checkpoint and leaves uncovered mutations dirty', () => {
    persistenceSyncMetadataState.selectNamespace('synced-unit');
    persistenceSyncMetadataState.setMetadata({
      observedRevision: 3,
      lastSuccessfulSyncRevision: 3,
      lastSuccessfulSyncAt: 'previous',
      isDirty: true,
      mutationVersion: 8,
    });

    markPersistenceSyncMetadataSynced(4, 'synced-now', 'hash-4', 7);

    expect(persistenceSyncMetadataState.getMetadata()).toEqual({
      observedRevision: 4,
      lastSuccessfulSyncRevision: 4,
      lastSuccessfulSyncAt: 'synced-now',
      highWaterEnvelopeHash: 'hash-4',
      isDirty: true,
      mutationVersion: 8,
    });
  });
});
