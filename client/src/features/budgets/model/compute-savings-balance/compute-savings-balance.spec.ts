import { describe, expect, it } from 'vitest';

import { computeSavingsBalance } from '#features/budgets/model/compute-savings-balance';
import type { PeriodHistoryRecord } from '#features/budgets/model/types/period-history-record';

const buildHistoryRecord = (
  id: string,
  amount: number,
  targetBudgetId: string,
  targetType: 'same_budget' | 'savings_budget' = 'savings_budget',
): PeriodHistoryRecord => ({
  id,
  budgetId: 'budget-source',
  periodFrom: '2026-03-01',
  periodTo: '2026-03-31',
  limitAmount: 100,
  spentAmount: 20,
  remainingAmount: 80,
  closedAt: '2026-04-01',
  rollover: { amount, targetBudgetId, targetType },
});

describe('computeSavingsBalance', () => {
  it('sums only rollovers targeting the requested savings budget', () => {
    expect(
      computeSavingsBalance('savings-1', [
        buildHistoryRecord('history-1', 30, 'savings-1'),
        buildHistoryRecord('history-2', 10, 'savings-2'),
        buildHistoryRecord('history-3', 5, 'savings-1', 'same_budget'),
      ]),
    ).toBe(30);
  });

  it('returns zero when no history contributes to the balance', () => {
    expect(computeSavingsBalance('savings-1', [])).toBe(0);
  });
});
