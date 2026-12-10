import { describe, expect, it } from 'vitest';

import { isBudgetRecord } from '#features/budgets/model/is-budget-record';
import type { BudgetRecord } from '#features/budgets/model/types/budget-record';

const standardBudget: BudgetRecord = {
  id: 'budget-1',
  workspaceId: 'workspace-1',
  name: 'Food',
  color: 'blue',
  limitAmount: 100,
  limitCurrency: 'PLN',
  categoryIds: ['food'],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'monthly' },
};

describe('isBudgetRecord', () => {
  it('accepts standard budgets with a valid period', () => {
    expect(isBudgetRecord(standardBudget)).toBe(true);
  });

  it('accepts savings budgets without a period', () => {
    expect(
      isBudgetRecord({
        ...standardBudget,
        budgetType: 'savings',
        period: null,
      }),
    ).toBe(true);
  });

  it('rejects malformed amounts and category ids', () => {
    expect(isBudgetRecord({ ...standardBudget, limitAmount: Number.NaN })).toBe(
      false,
    );
    expect(
      isBudgetRecord({ ...standardBudget, categoryIds: ['food', 42] }),
    ).toBe(false);
  });

  it('rejects savings budgets that contain a period', () => {
    expect(isBudgetRecord({ ...standardBudget, budgetType: 'savings' })).toBe(
      false,
    );
  });
});
