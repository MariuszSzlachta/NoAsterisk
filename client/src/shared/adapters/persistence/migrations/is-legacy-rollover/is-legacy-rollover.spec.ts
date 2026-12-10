import { describe, expect, it } from 'vitest';

import { isLegacyRollover } from '#shared/adapters/persistence/migrations/is-legacy-rollover';

describe('isLegacyRollover', () => {
  it('accepts null and valid rollover records only', () => {
    expect(isLegacyRollover(null)).toBe(true);
    expect(
      isLegacyRollover({
        amount: 25,
        targetType: 'same_budget',
        targetBudgetId: 'budget-1',
      }),
    ).toBe(true);
    expect(
      isLegacyRollover({
        amount: Number.NaN,
        targetType: 'savings_budget',
        targetBudgetId: 'budget-1',
      }),
    ).toBe(false);
    expect(
      isLegacyRollover({
        amount: 25,
        targetType: 'unknown',
        targetBudgetId: 'budget-1',
      }),
    ).toBe(false);
    expect(isLegacyRollover('invalid')).toBe(false);
  });
});
