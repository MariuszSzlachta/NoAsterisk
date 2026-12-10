import { describe, expect, it } from 'vitest';

import { ZERO_AMOUNT_VALUES } from '#features/csv-import/model/transformation/row-transformer/constants/zero-amount-values';

describe('ZERO_AMOUNT_VALUES', () => {
  it('recognizes the supported zero amount spellings', () => {
    expect(ZERO_AMOUNT_VALUES.has('0')).toBe(true);
    expect(ZERO_AMOUNT_VALUES.has('0,00')).toBe(true);
    expect(ZERO_AMOUNT_VALUES.has('0.00')).toBe(true);
  });

  it('does not classify a non-zero amount as zero', () => {
    expect(ZERO_AMOUNT_VALUES.has('0,01')).toBe(false);
  });
});
