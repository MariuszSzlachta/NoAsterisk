import { describe, expect, it } from 'vitest';

import { toNormalizedSet } from '#features/csv-import/model/anonymization/dictionaries/to-normalized-set';

describe('toNormalizedSet', () => {
  it('transforms each value and removes duplicates from the result', () => {
    expect(
      toNormalizedSet(['Demo', 'DEMO', 'Example'], (value) =>
        value.toLowerCase(),
      ),
    ).toEqual(new Set(['demo', 'example']));
  });
});
