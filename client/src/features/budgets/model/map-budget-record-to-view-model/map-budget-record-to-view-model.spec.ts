import { describe, expect, it } from 'vitest';

import { mapBudgetRecordToViewModel } from '#features/budgets/model/map-budget-record-to-view-model';
import type { BudgetTransactionInput } from '#features/budgets/model/types/budget-transaction-input';
import type { StandardBudgetRecord } from '#features/budgets/model/types/standard-budget-record';

const budget: StandardBudgetRecord = {
  id: 'budget-1',
  workspaceId: 'workspace-1',
  name: 'Groceries',
  color: 'teal',
  limitAmount: 500,
  limitCurrency: 'PLN',
  categoryIds: ['food'],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'custom', dateFrom: '2026-07-01', dateTo: '2026-07-31' },
};

const transactions: readonly BudgetTransactionInput[] = [
  {
    id: 'transaction-1',
    date: '2026-07-10',
    description: 'Market',
    amount: -125,
    currency: 'PLN',
    budgetId: 'budget-1',
  },
  {
    id: 'transaction-2',
    date: '2026-07-10',
    description: 'Other budget',
    amount: -75,
    currency: 'PLN',
    budgetId: 'budget-2',
  },
];

describe('mapBudgetRecordToViewModel', () => {
  it('computes period totals from transactions assigned to the budget', () => {
    const viewModel = mapBudgetRecordToViewModel(
      budget,
      transactions,
      new Date('2026-07-15T12:00:00.000Z'),
    );

    expect(viewModel).toMatchObject({
      id: 'budget-1',
      name: 'Groceries',
      spent: 125,
      limit: 500,
      remaining: 375,
      currency: 'PLN',
      transactions: [{ id: 'transaction-1', amount: -125 }],
    });
  });
});
