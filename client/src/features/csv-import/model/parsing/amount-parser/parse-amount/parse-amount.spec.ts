import { describe, expect, it } from 'vitest';

import { parseAmount } from '#features/csv-import/model/parsing/amount-parser/parse-amount';

describe('parseAmount', () => {
  it('parses Polish grouping, decimal and currency suffixes', () => {
    expect(parseAmount('1 234,50 PLN', 'pl')).toBe(1234.5);
  });

  it('preserves negative values written with a sign or parentheses', () => {
    expect(parseAmount('-12,50', 'pl')).toBe(-12.5);
    expect(parseAmount('(12,50)', 'pl')).toBe(-12.5);
  });

  it('parses English grouping and decimal separators', () => {
    expect(parseAmount('1,234.50 USD', 'en')).toBe(1234.5);
  });

  it('returns null for empty or non-numeric input', () => {
    expect(parseAmount('   ', 'pl')).toBeNull();
    expect(parseAmount('memo', 'en')).toBeNull();
  });
});
