import { describe, expect, it } from 'vitest';

import { isBudgetPeriodFilter } from '#features/budgets/ui/hooks/useBudgetFilters/is-budget-period-filter';

describe('isBudgetPeriodFilter', () => {
  it.each(['monthly', 'yearly', 'custom', 'savings'])(
    'accepts the %s budget period',
    (value) => {
      expect(isBudgetPeriodFilter(value)).toBe(true);
    },
  );

  it.each(['weekly', 'quarterly', '', 'invalid'])(
    'rejects %s as a budget period',
    (value) => {
      expect(isBudgetPeriodFilter(value)).toBe(false);
    },
  );
});
