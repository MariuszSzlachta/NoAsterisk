import { describe, expect, it, vi } from 'vitest';

import { setPersistenceSyncMetadataNamespace } from '#shared/adapters/persistence/sync-metadata/set-persistence-sync-metadata-namespace';
import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';

describe('setPersistenceSyncMetadataNamespace', () => {
  it('hydrates the selected namespace before notifying subscribers', () => {
    localStorage.setItem(
      'budget-sync-metadata:namespace-unit',
      JSON.stringify({ observedRevision: 6 }),
    );
    const listener = vi.fn<() => void>(() => {
      expect(persistenceSyncMetadataState.getMetadata().observedRevision).toBe(
        6,
      );
    });
    const unsubscribe = persistenceSyncMetadataState.subscribe(listener);

    setPersistenceSyncMetadataNamespace('namespace-unit');

    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });
});
