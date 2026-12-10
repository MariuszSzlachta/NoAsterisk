import { describe, expect, it } from 'vitest';

import { isLegacyBudgetPeriod } from '#shared/adapters/persistence/migrations/is-legacy-budget-period';

describe('isLegacyBudgetPeriod', () => {
  it('accepts supported periods and rejects extra or missing fields', () => {
    expect(isLegacyBudgetPeriod({ type: 'monthly' })).toBe(true);
    expect(isLegacyBudgetPeriod({ type: 'yearly' })).toBe(true);
    expect(
      isLegacyBudgetPeriod({
        type: 'custom',
        dateFrom: '2026-01-01',
        dateTo: '2026-12-31',
      }),
    ).toBe(true);
    expect(
      isLegacyBudgetPeriod({ type: 'monthly', dateFrom: '2026-01-01' }),
    ).toBe(false);
    expect(
      isLegacyBudgetPeriod({ type: 'custom', dateFrom: '2026-01-01' }),
    ).toBe(false);
    expect(isLegacyBudgetPeriod(null)).toBe(false);
  });
});
