import { describe, expect, it } from 'vitest';

import { hasAnchorPattern } from '#features/csv-import/model/parsing/strategies/helpers/has-anchor-pattern';

describe('hasAnchorPattern', () => {
  it('requires both date-start and amount-end evidence in the sample', () => {
    const rows = [
      ['2025-01-02', 'Synthetic item', '-12.50', '100.00'],
      ['2025-01-03', 'Synthetic item', '-8.00', '92.00'],
      ['2025-01-04', 'Synthetic item', '-4.00', '88.00'],
      ['metadata', 'description', 'not an amount', 'note'],
      ['metadata', 'description', 'not an amount', 'note'],
    ];

    expect(hasAnchorPattern(rows, 3)).toBe(true);
    expect(hasAnchorPattern(rows, 5)).toBe(false);
  });
});
