import { describe, expect, it } from 'vitest';

import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import { isSavingsBudget } from '#features/budgets/model/types/is-savings-budget';

const savingsBudget: BudgetRecord = {
  id: 'savings-1',
  workspaceId: 'workspace-1',
  name: 'Emergency fund',
  color: 'green',
  limitAmount: 1000,
  limitCurrency: 'PLN',
  categoryIds: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'savings',
  period: null,
};

describe('isSavingsBudget', () => {
  it('recognizes savings budgets', () => {
    expect(isSavingsBudget(savingsBudget)).toBe(true);
  });

  it('rejects standard budgets', () => {
    expect(
      isSavingsBudget({
        ...savingsBudget,
        budgetType: 'standard',
        period: { type: 'monthly' },
      }),
    ).toBe(false);
  });
});
