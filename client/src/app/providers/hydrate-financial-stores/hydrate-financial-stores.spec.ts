import { beforeEach, describe, expect, it, vi } from 'vitest';

import { hydrateFinancialStores } from '#app/providers/hydrate-financial-stores/hydrate-financial-stores';
import type { EncryptedRepository } from '#shared/adapters/persistence/ports';

const mocks = vi.hoisted(() => ({
  repository:
    vi.fn<
      typeof import('#shared/adapters/persistence/session').encryptedPersistence.repository
    >(),
  isUnlocked:
    vi.fn<
      typeof import('#shared/adapters/persistence/session').encryptedPersistence.isUnlocked
    >(),
}));

vi.mock('#shared/adapters/persistence/session', () => ({
  encryptedPersistence: {
    isUnlocked: mocks.isUnlocked,
    repository: mocks.repository,
  },
}));

describe('hydrateFinancialStores', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.repository.mockImplementation(
      <TRecord extends object>(): EncryptedRepository<TRecord> => ({
        get: () => Promise.resolve(undefined),
        getAll: () => Promise.resolve([]),
        put: () => Promise.resolve(),
        putMany: () => Promise.resolve(),
        putManyIfAbsent: () =>
          Promise.resolve({
            written: [],
            duplicatesSkipped: 0,
          }),
        putManyIfAbsentWithRelated: () =>
          Promise.resolve({
            written: [],
            duplicatesSkipped: 0,
          }),
        replace: () => Promise.resolve(),
        delete: () => Promise.resolve(),
        clear: () => Promise.resolve(),
      }),
    );
  });

  it('rejects hydration when the vault locks during repository reads', async () => {
    const isActive = vi.fn<() => boolean>().mockReturnValue(false);

    await expect(hydrateFinancialStores(isActive)).rejects.toThrow(
      'Vault session is locked',
    );

    expect(mocks.repository).toHaveBeenCalledTimes(6);
    expect(isActive).toHaveBeenCalledOnce();
  });
});
