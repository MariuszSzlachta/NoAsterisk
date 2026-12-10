import { describe, expect, it } from 'vitest';

import { getLastInflow } from '#features/budgets/model/get-last-inflow';
import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import type { PeriodHistoryRecord } from '#features/budgets/model/types/period-history-record';

const budget: BudgetRecord = {
  id: 'budget-source',
  workspaceId: 'workspace-1',
  name: 'Food',
  color: 'blue',
  limitAmount: 100,
  limitCurrency: 'PLN',
  categoryIds: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'monthly' },
};

const buildHistory = (closedAt: string): PeriodHistoryRecord => ({
  id: closedAt,
  budgetId: budget.id,
  periodFrom: '2026-03-01',
  periodTo: '2026-03-31',
  limitAmount: 100,
  spentAmount: 20,
  remainingAmount: 80,
  closedAt,
  rollover: {
    amount: 25,
    targetType: 'savings_budget',
    targetBudgetId: 'savings-1',
  },
});

describe('getLastInflow', () => {
  it('returns the newest savings inflow', () => {
    expect(
      getLastInflow(
        'savings-1',
        [buildHistory('2026-04-01'), buildHistory('2026-05-01')],
        [budget],
      ),
    ).toEqual({
      id: '2026-05-01',
      amount: 25,
      sourceBudgetName: 'Food',
      date: '2026-05-01',
    });
  });

  it('returns null when the history has no matching inflow', () => {
    expect(getLastInflow('savings-1', [], [budget])).toBeNull();
  });
});
