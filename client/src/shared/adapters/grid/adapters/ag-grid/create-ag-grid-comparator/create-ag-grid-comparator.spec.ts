import { describe, expect, it } from 'vitest';

import { createAgGridComparator } from '#shared/adapters/grid/adapters/ag-grid/create-ag-grid-comparator';

interface Row {
  readonly amount: number;
}

describe('createAgGridComparator', () => {
  it('compares row values for AG Grid', () => {
    const comparator = createAgGridComparator(
      'amount',
      (valueA, valueB) => valueA - valueB,
    );

    expect(
      comparator(
        10,
        4,
        { data: { amount: 10 } },
        { data: { amount: 4 } },
        false,
      ),
    ).toBe(6);
  });

  it('returns zero when either AG Grid row has no data', () => {
    const comparator = createAgGridComparator<Row>('amount', () => {
      throw new Error('The comparator should not run without row data');
    });

    expect(
      comparator(10, 4, { data: undefined }, { data: { amount: 4 } }, false),
    ).toBe(0);
  });
});
