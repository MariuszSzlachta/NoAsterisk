import { describe, expect, it } from 'vitest';

import { DIRECTION_AMOUNT_CLASS } from '#features/dashboard-widgets/ui/RecentTransactionsWidget/direction-amount-class';

describe('DIRECTION_AMOUNT_CLASS', () => {
  it('uses the income and expense semantic color classes', () => {
    expect(DIRECTION_AMOUNT_CLASS).toEqual({
      income: 'text-income',
      expense: 'text-expense',
    });
  });
});
