import { describe, expect, it } from 'vitest';

import { useRecurringExpensesQuery } from '#features/dashboard-widgets/api/useRecurringExpensesQuery';

describe('useRecurringExpensesQuery', () => {
  it('does not present placeholder expenses as real user data', () => {
    expect(useRecurringExpensesQuery()).toEqual({
      status: 'loaded',
      data: [],
    });
  });
});
