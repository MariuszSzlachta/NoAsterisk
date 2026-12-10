import { describe, expect, it, vi } from 'vitest';

import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import { writeSyncMetadata } from '#shared/adapters/persistence/sync-metadata/write-metadata';

describe('writeSyncMetadata', () => {
  it('updates memory and storage before notifying subscribers', () => {
    persistenceSyncMetadataState.selectNamespace('write-unit');
    const listener = vi.fn<() => void>(() => {
      expect(persistenceSyncMetadataState.getMetadata().observedRevision).toBe(
        5,
      );
      expect(localStorage.getItem('budget-sync-metadata:write-unit')).toContain(
        '"observedRevision":5',
      );
    });
    const unsubscribe = persistenceSyncMetadataState.subscribe(listener);

    writeSyncMetadata({
      observedRevision: 5,
      lastSuccessfulSyncRevision: undefined,
      lastSuccessfulSyncAt: undefined,
      isDirty: false,
      mutationVersion: 0,
    });

    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });
});
