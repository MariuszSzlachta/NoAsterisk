import { describe, expect, it } from 'vitest';

import { isBudgetPeriod } from '#features/budgets/model/is-budget-period';

describe('isBudgetPeriod', () => {
  it.each([{ type: 'monthly' }, { type: 'yearly' }])(
    'accepts a simple period record',
    (period): void => {
      expect(isBudgetPeriod(period)).toBe(true);
    },
  );

  it('accepts custom periods with both dates', () => {
    expect(
      isBudgetPeriod({
        type: 'custom',
        dateFrom: '2026-01-01',
        dateTo: '2026-01-31',
      }),
    ).toBe(true);
  });

  it('rejects unknown types, missing dates and extra fields', () => {
    expect(isBudgetPeriod({ type: 'weekly' })).toBe(false);
    expect(isBudgetPeriod({ type: 'custom', dateFrom: '2026-01-01' })).toBe(
      false,
    );
    expect(isBudgetPeriod({ type: 'monthly', dateFrom: '2026-01-01' })).toBe(
      false,
    );
  });
});
