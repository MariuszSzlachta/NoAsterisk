import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AUTO_SYNC_DEBOUNCE_MS } from '#app/routing/useVaultAutomaticSync/constants';
import { useVaultAutomaticSync } from '#app/routing/useVaultAutomaticSync/useVaultAutomaticSync';

const mocks = vi.hoisted(() => ({
  getGeneration:
    vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.getGeneration
    >(),
  getSyncMetadata:
    vi.fn<
      typeof import('#shared/adapters/persistence').persistenceSyncMetadata.get
    >(),
  subscribeSyncMetadata:
    vi.fn<
      typeof import('#shared/adapters/persistence').persistenceSyncMetadata.subscribe
    >(),
  synchronizeVault:
    vi.fn<
      typeof import('#features/user-settings/api/synchronize-vault/synchronize-vault').synchronizeVault
    >(),
  setRecoveryNotice:
    vi.fn<
      (
        notice:
          | { readonly generation: number; readonly revision: number }
          | undefined,
      ) => void
    >(),
}));

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: { getGeneration: mocks.getGeneration },
  persistenceSyncMetadata: {
    get: mocks.getSyncMetadata,
    subscribe: mocks.subscribeSyncMetadata,
  },
}));

vi.mock(
  '#features/user-settings/api/synchronize-vault/synchronize-vault',
  () => ({ synchronizeVault: mocks.synchronizeVault }),
);

vi.mock('#features/user-settings/store/useVaultSyncRecovery', () => ({
  useVaultSyncRecovery: {
    getState: () => ({ setNotice: mocks.setRecoveryNotice }),
  },
}));

describe('useVaultAutomaticSync', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    mocks.getGeneration.mockReturnValue(4);
    mocks.getSyncMetadata.mockReturnValue({
      observedRevision: 3,
      lastSuccessfulSyncRevision: 3,
      lastSuccessfulSyncAt: undefined,
      isDirty: true,
      mutationVersion: 5,
    });
    mocks.subscribeSyncMetadata.mockReturnValue(() => undefined);
    mocks.synchronizeVault.mockResolvedValue({ status: 'noop' });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces a dirty enabled session before synchronizing its records', async () => {
    renderHook(() => {
      useVaultAutomaticSync(true);
    });

    expect(mocks.synchronizeVault).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(AUTO_SYNC_DEBOUNCE_MS);
      await Promise.resolve();
    });

    expect(mocks.synchronizeVault).toHaveBeenCalledOnce();
    const records = mocks.synchronizeVault.mock.calls[0]?.[0].records;
    expect(Array.isArray(records?.transactions)).toBe(true);
    expect(Array.isArray(records?.rules)).toBe(true);
    expect(Array.isArray(records?.categories)).toBe(true);
    expect(Array.isArray(records?.budgets)).toBe(true);
    expect(Array.isArray(records?.periodHistory)).toBe(true);
    expect(Array.isArray(records?.importHistory)).toBe(true);
  });
});
