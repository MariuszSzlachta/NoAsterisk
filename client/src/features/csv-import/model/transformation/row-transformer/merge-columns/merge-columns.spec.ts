import { describe, expect, it } from 'vitest';

import { mergeColumns } from '#features/csv-import/model/transformation/row-transformer/merge-columns';

describe('mergeColumns', () => {
  it('trims and joins present values in the requested order', () => {
    expect(
      mergeColumns(
        { First: '  synthetic  ', Second: '', Third: 'purchase  ' },
        ['First', 'Second', 'Third'],
      ),
    ).toBe('synthetic purchase');
  });

  it('returns an empty string when every selected value is blank', () => {
    expect(mergeColumns({ First: ' ', Second: '' }, ['First', 'Second'])).toBe(
      '',
    );
  });
});
