import { describe, expect, it } from 'vitest';

import { getSpentAmountClass } from '#shared/ui/BudgetProgressList/get-spent-amount-class';

describe('getSpentAmountClass', () => {
  it.each([
    [800, 1000, 'text-muted-foreground'],
    [1001, 1000, 'text-expense/60'],
    [1250, 1000, 'text-expense/60'],
    [1251, 1000, 'text-expense/80'],
    [1500, 1000, 'text-expense/80'],
    [1501, 1000, 'text-expense'],
  ])('returns %s when spent is %s of %s', (spent, limit, expected) => {
    expect(getSpentAmountClass(spent, limit)).toBe(expected);
  });
});
