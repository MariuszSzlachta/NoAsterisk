import { describe, expect, it } from 'vitest';

import { isStrictPeriodHistory } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-period-history';
import type { VaultPeriodHistoryRecord } from '#features/user-settings/model/vault-payload/types';

const validPeriodHistory: VaultPeriodHistoryRecord = {
  id: 'period-1',
  budgetId: 'budget-1',
  periodFrom: '2026-01-01',
  periodTo: '2026-01-31',
  limitAmount: 1000,
  spentAmount: 200,
  remainingAmount: 800,
  closedAt: '2026-02-01T00:00:00.000Z',
  rollover: null,
};

describe('isStrictPeriodHistory', () => {
  it('accepts a valid period history record', () => {
    expect(isStrictPeriodHistory(validPeriodHistory)).toBe(true);
  });

  it('accepts a record with a valid rollover', () => {
    const periodHistory: VaultPeriodHistoryRecord = {
      ...validPeriodHistory,
      rollover: {
        amount: 25,
        targetType: 'same_budget',
        targetBudgetId: 'budget-1',
      },
    };

    expect(isStrictPeriodHistory(periodHistory)).toBe(true);
  });

  it('rejects a record with an invalid rollover', () => {
    const invalidPeriodHistory: object = {
      ...validPeriodHistory,
      rollover: { amount: 25, targetType: 'other_budget', targetBudgetId: '' },
    };

    expect(isStrictPeriodHistory(invalidPeriodHistory)).toBe(false);
  });
});
