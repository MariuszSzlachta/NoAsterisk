import { describe, expect, it } from 'vitest';

import { markPersistenceSyncMetadataDirty } from '#shared/adapters/persistence/sync-metadata/mark-persistence-dirty';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';

describe('markPersistenceSyncMetadataDirty', () => {
  it('marks the cache dirty and increments the mutation version', () => {
    persistenceSyncMetadataState.selectNamespace('dirty-unit');
    persistenceSyncMetadataState.setMetadata({
      observedRevision: 2,
      lastSuccessfulSyncRevision: 2,
      lastSuccessfulSyncAt: '2026-09-10T12:00:00.000Z',
      isDirty: false,
      mutationVersion: 4,
    });

    markPersistenceSyncMetadataDirty();

    expect(persistenceSyncMetadataState.getMetadata()).toMatchObject({
      isDirty: true,
      mutationVersion: 5,
      observedRevision: 2,
    });
  });
});
