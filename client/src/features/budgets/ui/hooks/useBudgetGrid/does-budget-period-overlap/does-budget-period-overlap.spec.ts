import type { DateRange } from 'react-day-picker';
import { describe, expect, it } from 'vitest';

import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import { doesBudgetPeriodOverlap } from '#features/budgets/ui/hooks/useBudgetGrid/does-budget-period-overlap';

const MONTHLY_BUDGET: BudgetRecord = {
  id: 'budget-1',
  workspaceId: 'workspace-1',
  name: 'Groceries',
  color: 'green',
  limitAmount: 500,
  limitCurrency: 'PLN',
  categoryIds: ['category-1'],
  createdAt: '2026-06-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'monthly' },
};

const NOW = new Date(2026, 5, 15);

describe('doesBudgetPeriodOverlap', () => {
  it('returns true when the range intersects the budget period', () => {
    const range: DateRange = {
      from: new Date(2026, 5, 20),
      to: new Date(2026, 6, 5),
    };

    expect(doesBudgetPeriodOverlap(MONTHLY_BUDGET, range, NOW)).toBe(true);
  });

  it('includes ranges that start on the period end boundary', () => {
    const periodEnd = new Date(2026, 5, 30, 23, 59, 59, 999);
    const range: DateRange = {
      from: periodEnd,
      to: new Date(2026, 6, 1),
    };

    expect(doesBudgetPeriodOverlap(MONTHLY_BUDGET, range, NOW)).toBe(true);
  });

  it.each([
    { from: new Date(2026, 4, 1), to: new Date(2026, 4, 31) },
    { from: new Date(2026, 6, 1), to: new Date(2026, 6, 31) },
    { from: undefined, to: new Date(2026, 6, 1) },
    { from: new Date(2026, 5, 1), to: undefined },
  ])('returns false when range $from to $to does not intersect', (range) => {
    expect(doesBudgetPeriodOverlap(MONTHLY_BUDGET, range, NOW)).toBe(false);
  });

  it('returns false for a savings budget without a period', () => {
    const savingsBudget: BudgetRecord = {
      ...MONTHLY_BUDGET,
      budgetType: 'savings',
      period: null,
    };
    const range: DateRange = {
      from: new Date(2026, 5, 1),
      to: new Date(2026, 5, 30),
    };

    expect(doesBudgetPeriodOverlap(savingsBudget, range, NOW)).toBe(false);
  });
});
