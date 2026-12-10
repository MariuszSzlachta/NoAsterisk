import { describe, expect, it, vi } from 'vitest';

import { createAgGridComparator } from '#shared/adapters/grid/adapters/ag-grid/create-ag-grid-comparator';
import { mapColumns } from '#shared/adapters/grid/adapters/ag-grid/useAgGrid/map-columns/map-columns';
import type { GridColumn } from '#shared/adapters/grid/ports/types';

interface TestRow {
  readonly id: string;
  readonly amount: number;
}

describe('mapColumns', () => {
  it('maps field configuration and delegates custom comparison to the row values', () => {
    const comparator = vi.fn<
      (
        valueA: string | number,
        valueB: string | number,
        rowA: TestRow,
        rowB: TestRow,
      ) => number
    >((valueA: string | number, valueB: string | number): number =>
      typeof valueA === 'number' && typeof valueB === 'number'
        ? valueA - valueB
        : 0,
    );
    const columns: readonly GridColumn<TestRow>[] = [
      { field: 'amount', headerName: 'Amount', comparator, width: 120 },
    ];

    const [column] = mapColumns(columns);

    expect(column).toMatchObject({
      field: 'amount',
      headerName: 'Amount',
      width: 120,
      sortable: true,
      editable: false,
    });
    const agGridComparator = column?.comparator;
    if (typeof agGridComparator !== 'function') {
      throw new Error(
        'Expected the amount column to use a comparator function',
      );
    }

    expect(agGridComparator).toBeTypeOf('function');
    const compareRows = createAgGridComparator('amount', comparator);
    expect(
      compareRows(
        100,
        50,
        { data: { id: 'a', amount: 100 } },
        { data: { id: 'b', amount: 50 } },
        false,
      ),
    ).toBe(50);
    expect(comparator).toHaveBeenCalledWith(
      100,
      50,
      { id: 'a', amount: 100 },
      { id: 'b', amount: 50 },
    );
  });
});
