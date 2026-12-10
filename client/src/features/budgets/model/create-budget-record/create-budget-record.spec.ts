import { describe, expect, it } from 'vitest';

import { createBudgetRecord } from '#features/budgets/model/create-budget-record';
import type { CreateBudgetProps } from '#features/budgets/model/types/create-budget-props';

const standardBudgetProps: CreateBudgetProps = {
  workspaceId: 'workspace-1',
  name: '  Groceries  ',
  budgetType: 'standard',
  color: '  teal  ',
  limitAmount: 500,
  limitCurrency: 'pln',
  period: { type: 'monthly' },
  categoryIds: ['category-1'],
};

describe('createBudgetRecord', () => {
  it('normalizes fields and creates a standard budget record', () => {
    const record = createBudgetRecord(standardBudgetProps);

    expect(record).toMatchObject({
      workspaceId: 'workspace-1',
      name: 'Groceries',
      color: 'teal',
      limitAmount: 500,
      limitCurrency: 'PLN',
      categoryIds: ['category-1'],
      budgetType: 'standard',
      period: { type: 'monthly' },
      isArchived: false,
    });
    expect(record.id).toBeTruthy();
    expect(Number.isNaN(Date.parse(record.createdAt))).toBe(false);
  });

  it('creates a savings budget without a period', () => {
    const record = createBudgetRecord({
      ...standardBudgetProps,
      budgetType: 'savings',
      period: null,
    });

    expect(record).toMatchObject({ budgetType: 'savings', period: null });
  });

  it('rejects a negative limit amount', () => {
    expect(() =>
      createBudgetRecord({ ...standardBudgetProps, limitAmount: -1 }),
    ).toThrow('limitAmount must be a non-negative finite number');
  });
});
