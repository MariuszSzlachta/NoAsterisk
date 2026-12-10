import { describe, expect, it } from 'vitest';

import { useBudgetQuery } from '#features/dashboard-widgets/api/useBudgetQuery';
import type { BudgetProgressSources } from '#features/dashboard-widgets/model/types';

const SOURCES: BudgetProgressSources = {
  categories: [],
  budgets: [
    {
      id: 'budget-1',
      name: 'Groceries',
      budgetType: 'standard',
      isArchived: false,
      limitAmount: 500,
      color: 'green',
    },
    {
      id: 'budget-2',
      name: 'Savings',
      budgetType: 'savings',
      isArchived: false,
      limitAmount: 1000,
      color: 'blue',
    },
    {
      id: 'budget-3',
      name: 'Archived',
      budgetType: 'standard',
      isArchived: true,
      limitAmount: 300,
      color: 'gray',
    },
  ],
  transactions: [
    {
      id: 'expense-1',
      date: '2026-01-02',
      description: 'Market',
      amount: -20,
      currency: 'PLN',
      budgetId: 'budget-1',
      contentHash: 'hash-1',
      batchId: 'batch-1',
      importedAt: '2026-01-02T00:00:00.000Z',
    },
    {
      id: 'income-1',
      date: '2026-01-03',
      description: 'Refund',
      amount: 5,
      currency: 'PLN',
      budgetId: 'budget-1',
      contentHash: 'hash-2',
      batchId: 'batch-1',
      importedAt: '2026-01-03T00:00:00.000Z',
    },
  ],
};

describe('useBudgetQuery', () => {
  it('builds dashboard data from active standard budgets and their expenses', () => {
    expect(useBudgetQuery(SOURCES)).toEqual({
      status: 'loaded',
      data: [
        {
          label: 'Groceries',
          spent: 20,
          limit: 500,
          color: 'green',
        },
      ],
    });
  });
});
