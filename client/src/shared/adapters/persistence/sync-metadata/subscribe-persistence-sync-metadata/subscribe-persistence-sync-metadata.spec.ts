import { describe, expect, it, vi } from 'vitest';

import { persistenceSyncMetadataState } from '#shared/adapters/persistence/sync-metadata/state';
import { subscribePersistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata/subscribe-persistence-sync-metadata';

describe('subscribePersistenceSyncMetadata', () => {
  it('removes the listener when the returned unsubscribe function is called', () => {
    const listener = vi.fn<() => void>();
    const unsubscribe = subscribePersistenceSyncMetadata(listener);
    unsubscribe();
    persistenceSyncMetadataState.notify();

    expect(listener).not.toHaveBeenCalled();
  });
});
