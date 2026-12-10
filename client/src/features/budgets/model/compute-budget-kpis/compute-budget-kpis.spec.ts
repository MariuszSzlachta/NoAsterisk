import { describe, expect, it } from 'vitest';

import { computeBudgetKpis } from '#features/budgets/model/compute-budget-kpis';
import type { BudgetViewModel } from '#features/budgets/model/types/budget-view-model';

const buildBudget = (
  overrides: Partial<BudgetViewModel> = {},
): BudgetViewModel => ({
  id: 'budget-1',
  name: 'Food',
  color: 'blue',
  status: 'onTrack',
  statusLabel: 'onTrack',
  periodLabel: 'March 2026',
  daysRemaining: 10,
  spent: 25,
  limit: 100,
  remaining: 75,
  currency: 'PLN',
  progressPercent: 25,
  spentPercent: 25,
  timePercent: 50,
  transactions: [],
  ...overrides,
});

describe('computeBudgetKpis', () => {
  it('returns zero totals and the default currency when no budgets exist', () => {
    expect(computeBudgetKpis([], 'EUR')).toEqual({
      totalPlanned: 0,
      totalSpent: 0,
      totalRemaining: 0,
      needsAttentionCount: 0,
      currency: 'EUR',
    });
  });

  it('aggregates totals and counts budgets needing attention', () => {
    expect(
      computeBudgetKpis(
        [
          buildBudget({ limit: 100, spent: 60, status: 'warning' }),
          buildBudget({
            id: 'budget-2',
            limit: 50,
            spent: 70,
            status: 'overBudget',
          }),
          buildBudget({ id: 'budget-3', limit: 30, spent: 10 }),
        ],
        'EUR',
      ),
    ).toEqual({
      totalPlanned: 180,
      totalSpent: 140,
      totalRemaining: 40,
      needsAttentionCount: 2,
      currency: 'PLN',
    });
  });

  it('rejects mixed-currency totals', () => {
    expect(() =>
      computeBudgetKpis(
        [buildBudget(), buildBudget({ id: 'budget-2', currency: 'EUR' })],
        'PLN',
      ),
    ).toThrow('mixed currencies detected');
  });
});
