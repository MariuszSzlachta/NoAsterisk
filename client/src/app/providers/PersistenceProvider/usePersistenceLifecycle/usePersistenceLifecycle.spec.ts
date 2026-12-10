import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { clearHydratedFinancialStores } from '#app/providers/hydrate-financial-stores';
import { usePersistenceLifecycle } from '#app/providers/PersistenceProvider/usePersistenceLifecycle/usePersistenceLifecycle';
import type {
  PersistenceSessionSnapshot,
  PersistentStorageStatus,
} from '#shared/adapters/persistence';

const mocks = vi.hoisted(() => ({
  getSnapshot: vi.fn<() => PersistenceSessionSnapshot>(),
  isUnlocked: vi.fn<() => boolean>(),
  lock: vi.fn<() => void>(),
  requestPersistentStorage: vi.fn<() => Promise<PersistentStorageStatus>>(),
  subscribe: vi.fn<(listener: () => void) => () => void>(),
  unsubscribe: vi.fn<() => void>(),
  clearHydratedFinancialStores: vi.fn<() => void>(),
}));

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    getSnapshot: mocks.getSnapshot,
    isUnlocked: mocks.isUnlocked,
    lock: mocks.lock,
    requestPersistentStorage: mocks.requestPersistentStorage,
    subscribe: mocks.subscribe,
  },
}));

vi.mock('#app/providers/hydrate-financial-stores', () => ({
  clearHydratedFinancialStores: mocks.clearHydratedFinancialStores,
}));

describe('usePersistenceLifecycle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSnapshot.mockReturnValue({
      status: 'locked',
      error: undefined,
      warning: undefined,
      storage: 'unknown',
    });
    mocks.isUnlocked.mockReturnValue(false);
    mocks.requestPersistentStorage.mockResolvedValue('unknown');
    mocks.subscribe.mockReturnValue(mocks.unsubscribe);
  });

  it('requests persistent storage, clears locked data, and unsubscribes on cleanup', () => {
    const { unmount } = renderHook(() => {
      usePersistenceLifecycle();
    });

    expect(mocks.requestPersistentStorage).toHaveBeenCalledOnce();
    expect(clearHydratedFinancialStores).toHaveBeenCalledOnce();
    expect(mocks.subscribe).toHaveBeenCalledOnce();

    unmount();

    expect(mocks.unsubscribe).toHaveBeenCalledOnce();
  });
});
