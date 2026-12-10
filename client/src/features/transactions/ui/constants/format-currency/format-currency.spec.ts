import { describe, expect, it } from 'vitest';

import { formatCurrency } from '#features/transactions/ui/constants/format-currency';

describe('formatCurrency', () => {
  it.each<[number, string, string]>([
    [12_345.6, 'PLN', '+12\u00a0345,60\u00a0zł'],
    [-19.99, 'EUR', '-19,99\u00a0€'],
    [0, 'JPY', '+0\u00a0JPY'],
  ])(
    'formats amount %s in %s using Polish currency conventions',
    (amount, currency, expected) => {
      expect(formatCurrency(amount, currency)).toBe(expected);
    },
  );
});
