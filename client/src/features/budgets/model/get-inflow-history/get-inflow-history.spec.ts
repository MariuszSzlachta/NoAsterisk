import { describe, expect, it } from 'vitest';

import { getInflowHistory } from '#features/budgets/model/get-inflow-history';
import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import type { PeriodHistoryRecord } from '#features/budgets/model/types/period-history-record';

const sourceBudget: BudgetRecord = {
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

const buildHistory = (
  id: string,
  budgetId: string,
  closedAt: string,
): PeriodHistoryRecord => ({
  id,
  budgetId,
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

describe('getInflowHistory', () => {
  it('returns matching inflows newest first and labels deleted sources as missing', () => {
    expect(
      getInflowHistory(
        'savings-1',
        [
          buildHistory('history-old', 'budget-source', '2026-04-01'),
          buildHistory('history-new', 'budget-deleted', '2026-05-01'),
          {
            ...buildHistory('history-other', 'budget-source', '2026-06-01'),
            rollover: null,
          },
        ],
        [sourceBudget],
      ),
    ).toEqual([
      {
        id: 'history-new',
        amount: 25,
        sourceBudgetName: undefined,
        date: '2026-05-01',
      },
      {
        id: 'history-old',
        amount: 25,
        sourceBudgetName: 'Food',
        date: '2026-04-01',
      },
    ]);
  });
});
