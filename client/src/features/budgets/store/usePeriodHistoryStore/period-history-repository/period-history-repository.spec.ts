import { describe, expect, it, vi } from 'vitest';

import { isPeriodHistoryRecord } from '#features/budgets/model/is-period-history-record';
import type { PeriodHistoryRecord } from '#features/budgets/model/types/period-history-record';
import { periodHistoryRepository } from '#features/budgets/store/usePeriodHistoryStore/period-history-repository/period-history-repository';

const mocks = vi.hoisted(() => {
  const createRepository = <
    TRecord extends object,
  >(): import('#shared/adapters/persistence/ports').EncryptedRepository<TRecord> => ({
    get: () => Promise.resolve(undefined),
    getAll: () => Promise.resolve([]),
    put: () => Promise.resolve(),
    putMany: () => Promise.resolve(),
    putManyIfAbsent: () =>
      Promise.resolve({ written: [], duplicatesSkipped: 0 }),
    putManyIfAbsentWithRelated: () =>
      Promise.resolve({ written: [], duplicatesSkipped: 0 }),
    replace: () => Promise.resolve(),
    delete: () => Promise.resolve(),
    clear: () => Promise.resolve(),
  });

  return {
    repository:
      vi.fn<
        typeof import('#shared/adapters/persistence/session').encryptedPersistence.repository
      >(createRepository),
  };
});

vi.mock('#shared/adapters/persistence/session', () => ({
  encryptedPersistence: {
    repository: mocks.repository,
  },
}));

const historyRecord: PeriodHistoryRecord = {
  id: 'history-1',
  budgetId: 'budget-1',
  periodFrom: '2026-01-01',
  periodTo: '2026-01-31',
  limitAmount: 1200,
  spentAmount: 1000,
  remainingAmount: 200,
  closedAt: '2026-02-01T00:00:00.000Z',
  rollover: null,
};

describe('periodHistoryRepository', () => {
  it('registers the period-history collection, validator, and stable ID selector', () => {
    expect(mocks.repository).toHaveBeenCalledOnce();
    expect(mocks.repository.mock.calls[0]?.[0]).toBe('period-history');
    expect(mocks.repository.mock.calls[0]?.[1]).toBe(isPeriodHistoryRecord);

    const getId = mocks.repository.mock.calls[0]?.[2];
    expect(getId?.(historyRecord)).toBe('history-1');
    expect(periodHistoryRepository).toBeDefined();
  });
});
