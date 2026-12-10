import { describe, expect, it } from 'vitest';

import { formatAmount } from '#features/dashboard-widgets/model/transformers/format-amount';

describe('formatAmount', () => {
  it('formats fractional and whole złoty amounts with two decimals', () => {
    expect(formatAmount(23.99)).toBe('23,99 zł');
    expect(formatAmount(49)).toBe('49,00 zł');
  });
});
