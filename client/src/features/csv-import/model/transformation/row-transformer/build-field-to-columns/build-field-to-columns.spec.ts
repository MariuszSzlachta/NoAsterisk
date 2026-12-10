import { describe, expect, it } from 'vitest';

import { buildFieldToColumns } from '#features/csv-import/model/transformation/row-transformer/build-field-to-columns';

describe('buildFieldToColumns', () => {
  it('collects mergeable fields and keeps only the first non-mergeable field', () => {
    expect(
      buildFieldToColumns({
        Date: 'date',
        PrimaryTitle: 'title',
        SecondaryTitle: 'title',
        Amount: 'amount',
        OtherAmount: 'amount',
        Ignored: undefined,
      }),
    ).toEqual({
      date: ['Date'],
      title: ['PrimaryTitle', 'SecondaryTitle'],
      amount: ['Amount'],
    });
  });
});
