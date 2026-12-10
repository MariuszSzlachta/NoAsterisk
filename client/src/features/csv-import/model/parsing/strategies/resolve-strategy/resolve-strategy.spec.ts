import { describe, expect, it } from 'vitest';

import { resolveStrategy } from '#features/csv-import/model/parsing/strategies/resolve-strategy';

describe('resolveStrategy', () => {
  it('merges overflow into a known descriptive column when no amount tail exists', () => {
    const result = resolveStrategy(
      ['Date', 'Description', 'Category'],
      [['metadata', 'one', 'two', 'continued']],
      ';',
    );

    expect(result.strategy.type).toBe('overflow-merge');
    expect(result.config).toEqual({
      expectedColumnCount: 3,
      separator: ';',
      overflowColumnIndex: 1,
      fixedTailColumns: 1,
    });
  });
});
