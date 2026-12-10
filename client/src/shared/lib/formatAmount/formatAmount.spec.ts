import { describe, expect, it } from 'vitest';

import { formatAmount } from '#shared/lib/formatAmount/formatAmount';

describe('formatAmount', () => {
  it('formats amounts with two decimal places using the Polish locale', () => {
    const formattedAmount = formatAmount(12345.5)
      .replaceAll('\u00a0', ' ')
      .replaceAll('\u202f', ' ');

    expect(formattedAmount).toBe('12 345,50');
  });

  it('rounds to two decimal places and preserves the sign', () => {
    expect(formatAmount(-12.345)).toBe('-12,35');
  });
});
