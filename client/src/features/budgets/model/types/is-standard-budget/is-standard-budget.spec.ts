import { describe, expect, it } from 'vitest';

import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import { isStandardBudget } from '#features/budgets/model/types/is-standard-budget';

const standardBudget: BudgetRecord = {
  id: 'budget-1',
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

describe('isStandardBudget', () => {
  it('recognizes standard budgets', () => {
    expect(isStandardBudget(standardBudget)).toBe(true);
  });

  it('rejects savings budgets', () => {
    expect(
      isStandardBudget({
        ...standardBudget,
        budgetType: 'savings',
        period: null,
      }),
    ).toBe(false);
  });
});
