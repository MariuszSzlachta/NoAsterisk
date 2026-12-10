import { describe, expect, it } from 'vitest';

import { isBudgetPeriodFilter } from '#pages/BudgetsPage/useBudgetsPage/is-budget-period-filter';

describe('isBudgetPeriodFilter', () => {
  it('accepts each supported period', () => {
    expect(isBudgetPeriodFilter('monthly')).toBe(true);
    expect(isBudgetPeriodFilter('yearly')).toBe(true);
    expect(isBudgetPeriodFilter('custom')).toBe(true);
  });

  it('rejects unknown periods', () => {
    expect(isBudgetPeriodFilter('weekly')).toBe(false);
  });
});
