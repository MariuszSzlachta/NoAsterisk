import { describe, expect, it } from 'vitest';

import { isBudgetRecord } from '#shared/adapters/persistence/migrations/legacy-validators/is-budget-record';

describe('isBudgetRecord', () => {
  it('accepts standard and savings records with matching periods', () => {
    const common = {
      id: 'budget-1',
      workspaceId: 'workspace-1',
      name: 'Monthly',
      color: 'blue',
      limitAmount: 100,
      limitCurrency: 'PLN',
      categoryIds: ['category-1'],
      createdAt: '2026-01-01T00:00:00.000Z',
      isArchived: false,
    };

    expect(
      isBudgetRecord({
        ...common,
        budgetType: 'standard',
        period: { type: 'monthly' },
      }),
    ).toBe(true);
    expect(
      isBudgetRecord({ ...common, budgetType: 'savings', period: null }),
    ).toBe(true);
    expect(
      isBudgetRecord({
        ...common,
        budgetType: 'savings',
        period: { type: 'monthly' },
      }),
    ).toBe(false);
    expect(isBudgetRecord(null)).toBe(false);
  });
});
