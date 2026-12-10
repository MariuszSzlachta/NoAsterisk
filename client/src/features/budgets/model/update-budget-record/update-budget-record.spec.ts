import { describe, expect, it } from 'vitest';

import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import type { UpdateBudgetProps } from '#features/budgets/model/types/update-budget-props';
import { updateBudgetRecord } from '#features/budgets/model/update-budget-record';

const existingBudget: BudgetRecord = {
  id: 'budget-1',
  workspaceId: 'workspace-1',
  name: 'Groceries',
  color: 'teal',
  limitAmount: 500,
  limitCurrency: 'PLN',
  categoryIds: ['category-1'],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'monthly' },
};

describe('updateBudgetRecord', () => {
  it('updates and normalizes supplied fields while preserving identity', () => {
    const props: UpdateBudgetProps = {
      name: '  Food  ',
      color: '  blue  ',
      limitCurrency: 'eur',
    };

    expect(updateBudgetRecord(existingBudget, props)).toEqual({
      ...existingBudget,
      name: 'Food',
      color: 'blue',
      limitCurrency: 'EUR',
    });
  });

  it('keeps existing fields when they are omitted', () => {
    expect(updateBudgetRecord(existingBudget, {})).toEqual(existingBudget);
  });

  it('rejects removing a standard budget period', () => {
    expect(() => updateBudgetRecord(existingBudget, { period: null })).toThrow(
      'Cannot remove period from standard budget',
    );
  });
});
