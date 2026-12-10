import { describe, expect, it } from 'vitest';

import { formatAmount } from '#shared/ui/BudgetProgressList/format-amount';

describe('formatAmount', () => {
  it('formats Polish currency values with two fraction digits', () => {
    expect(formatAmount(800, 'zł')).toBe('800,00 zł');
    expect(formatAmount(80, '€')).toBe('80,00 €');
  });
});
