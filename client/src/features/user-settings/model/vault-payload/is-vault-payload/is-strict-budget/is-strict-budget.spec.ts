import { describe, expect, it } from 'vitest';

import { isStrictBudget } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-budget';
import type { VaultBudgetRecord } from '#features/user-settings/model/vault-payload/types';

const validStandardBudget: VaultBudgetRecord = {
  id: 'budget-1',
  workspaceId: 'workspace-1',
  name: 'Monthly budget',
  color: '#008000',
  limitAmount: 1000,
  limitCurrency: 'PLN',
  categoryIds: ['category-1'],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'monthly' },
};

const validSavingsBudget: VaultBudgetRecord = {
  ...validStandardBudget,
  budgetType: 'savings',
  period: null,
};

describe('isStrictBudget', () => {
  it('accepts a standard budget with a period', () => {
    expect(isStrictBudget(validStandardBudget)).toBe(true);
  });

  it('accepts a savings budget without a period', () => {
    expect(isStrictBudget(validSavingsBudget)).toBe(true);
  });

  it('rejects category identifiers that are not strings', () => {
    const invalidBudget: object = {
      ...validStandardBudget,
      categoryIds: ['category-1', 42],
    };

    expect(isStrictBudget(invalidBudget)).toBe(false);
  });
});
