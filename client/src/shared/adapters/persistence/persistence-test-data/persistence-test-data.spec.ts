import { describe, expect, it } from 'vitest';

import { persistenceTestData } from '#shared/adapters/persistence/persistence-test-data';

describe('persistenceTestData', () => {
  it('creates consistent default records and applies explicit overrides', () => {
    const transaction = persistenceTestData.createTransaction({
      amount: 25,
      categoryId: 'category-2',
    });
    const budget = persistenceTestData.createBudget({
      name: 'Transport',
      limitAmount: 250,
    });

    expect(transaction).toMatchObject({
      id: 'tx-1',
      amount: 25,
      categoryId: 'category-2',
      currency: 'PLN',
    });
    expect(budget).toMatchObject({
      id: 'budget-1',
      name: 'Transport',
      limitAmount: 250,
      budgetType: 'standard',
    });
  });
});
