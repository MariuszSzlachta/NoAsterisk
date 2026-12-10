import type { GridColumn } from '#shared/adapters/grid/ports/types';

interface RowNodeData<TRow> {
  readonly data: TRow | null | undefined;
}

export const createAgGridComparator =
  <TRow>(
    field: Extract<keyof TRow, string>,
    comparator: NonNullable<GridColumn<TRow>['comparator']>,
  ): ((
    valueA: TRow[Extract<keyof TRow, string>],
    valueB: TRow[Extract<keyof TRow, string>],
    nodeA: RowNodeData<TRow>,
    nodeB: RowNodeData<TRow>,
    isDescending: boolean,
  ) => number) =>
  (_valueA, _valueB, nodeA, nodeB, _isDescending) => {
    const rowA = nodeA.data;
    const rowB = nodeB.data;
    if (
      rowA === null ||
      rowA === undefined ||
      rowB === null ||
      rowB === undefined
    ) {
      return 0;
    }

    return comparator(rowA[field], rowB[field], rowA, rowB);
  };
