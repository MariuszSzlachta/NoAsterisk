import { describe, expect, it, vi } from 'vitest';

import { isBudgetRecord } from '#features/budgets/model/is-budget-record';
import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import { budgetRepository } from '#features/budgets/store/useBudgetsStore/budget-repository/budget-repository';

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

const budget: BudgetRecord = {
  id: 'budget-1',
  workspaceId: 'workspace-1',
  name: 'Groceries',
  color: '#34d399',
  limitAmount: 1200,
  limitCurrency: 'PLN',
  categoryIds: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'monthly' },
};

describe('budgetRepository', () => {
  it('registers the budget collection, validator, and stable ID selector', () => {
    expect(mocks.repository).toHaveBeenCalledOnce();
    expect(mocks.repository.mock.calls[0]?.[0]).toBe('budgets');
    expect(mocks.repository.mock.calls[0]?.[1]).toBe(isBudgetRecord);

    const getId = mocks.repository.mock.calls[0]?.[2];
    expect(getId?.(budget)).toBe('budget-1');
    expect(budgetRepository).toBeDefined();
  });
});
