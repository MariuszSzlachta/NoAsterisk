import { describe, expect, it } from 'vitest';

import { detectOverflowColumnIndex } from '#features/csv-import/model/parsing/strategies/helpers/detect-overflow-column-index';

describe('detectOverflowColumnIndex', () => {
  it('finds the first descriptive column after normalizing its header', () => {
    expect(
      detectOverflowColumnIndex([
        'Date',
        ' #Transaction description ',
        'Amount',
        'Details',
      ]),
    ).toBe(1);
  });

  it('returns undefined when headers contain no description fields', () => {
    expect(detectOverflowColumnIndex(['Date', 'Category', 'Amount'])).toBe(
      undefined,
    );
  });
});
