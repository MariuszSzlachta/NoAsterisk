import { describe, expect, it } from 'vitest';

import { toMonthlyAmount } from '#features/dashboard-widgets/model/transformers/to-monthly-amount';

describe('toMonthlyAmount', () => {
  it('leaves monthly values unchanged and divides annual values by twelve', () => {
    expect(toMonthlyAmount(100, 'monthly')).toBe(100);
    expect(toMonthlyAmount(240, 'yearly')).toBe(20);
  });
});
