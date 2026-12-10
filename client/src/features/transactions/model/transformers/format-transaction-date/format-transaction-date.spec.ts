import { describe, expect, it } from 'vitest';

import { formatTransactionDate } from '#features/transactions/model/transformers/format-transaction-date';

describe('formatTransactionDate', () => {
  it.each([
    ['2026-06-15', '15.06.2026'],
    ['invalid', 'invalid'],
    ['2026-06', '2026-06'],
  ])('formats date %s as %s', (isoDate, expected) => {
    expect(formatTransactionDate(isoDate)).toBe(expected);
  });
});
