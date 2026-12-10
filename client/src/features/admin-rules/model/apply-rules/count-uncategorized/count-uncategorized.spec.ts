import { describe, expect, it } from 'vitest';

import { countUncategorized } from '#features/admin-rules/model/apply-rules/count-uncategorized';

describe('countUncategorized', () => {
  it('counts transactions without a category', () => {
    expect(
      countUncategorized([
        {},
        { categoryId: 'food' },
        { categoryId: undefined },
      ]),
    ).toBe(2);
  });

  it('returns zero for an empty transaction list', () => {
    expect(countUncategorized([])).toBe(0);
  });
});
