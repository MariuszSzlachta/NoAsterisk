import { describe, expect, it } from 'vitest';

import { rememberPersistenceSyncRevision } from '#shared/adapters/persistence/sync-metadata/remember-persistence-revision';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';

describe('rememberPersistenceSyncRevision', () => {
  it('stores the observed revision and its optional high-water hash', () => {
    persistenceSyncMetadataState.selectNamespace('remember-unit');
    persistenceSyncMetadataState.setMetadata({
      observedRevision: 2,
      lastSuccessfulSyncRevision: 2,
      lastSuccessfulSyncAt: 'previous',
      isDirty: true,
      mutationVersion: 3,
    });

    rememberPersistenceSyncRevision(5, 'hash-5');

    expect(persistenceSyncMetadataState.getMetadata()).toMatchObject({
      observedRevision: 5,
      highWaterEnvelopeHash: 'hash-5',
      lastSuccessfulSyncRevision: 2,
      isDirty: true,
    });
  });
});
