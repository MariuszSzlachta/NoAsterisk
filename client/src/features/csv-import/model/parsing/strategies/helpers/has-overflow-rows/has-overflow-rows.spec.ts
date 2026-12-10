import { describe, expect, it } from 'vitest';

import { hasOverflowRows } from '#features/csv-import/model/parsing/strategies/helpers/has-overflow-rows';

describe('hasOverflowRows', () => {
  it('checks only rows inside the requested sample window', () => {
    const rows = [
      ['A', 'B', 'C'],
      ['D', 'E', 'F'],
      ['G', 'H', 'I', 'J'],
    ];

    expect(hasOverflowRows(rows, 3, 2)).toBe(false);
    expect(hasOverflowRows(rows, 3, 3)).toBe(true);
  });
});
