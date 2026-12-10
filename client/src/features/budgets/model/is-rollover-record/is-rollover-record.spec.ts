import { describe, expect, it } from 'vitest';

import { isRolloverRecord } from '#features/budgets/model/is-rollover-record';

describe('isRolloverRecord', () => {
  it('accepts finite amounts and supported targets', () => {
    expect(
      isRolloverRecord({
        amount: 20,
        targetType: 'savings_budget',
        targetBudgetId: 'savings-1',
      }),
    ).toBe(true);
  });

  it('rejects malformed amounts and unknown target types', () => {
    expect(
      isRolloverRecord({
        amount: Number.NaN,
        targetType: 'same_budget',
        targetBudgetId: 'budget-1',
      }),
    ).toBe(false);
    expect(
      isRolloverRecord({
        amount: 20,
        targetType: 'other',
        targetBudgetId: 'budget-1',
      }),
    ).toBe(false);
  });
});
