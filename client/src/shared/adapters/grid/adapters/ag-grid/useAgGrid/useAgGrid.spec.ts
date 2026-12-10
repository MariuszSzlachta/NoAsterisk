import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { GridColumn } from '#shared/adapters/grid';
import { useAgGrid } from '#shared/adapters/grid/adapters/ag-grid/useAgGrid';

interface TestRow {
  readonly id: string;
  readonly name: string;
  readonly amount: number;
}

const testColumns: readonly GridColumn<TestRow>[] = [
  { field: 'name', headerName: 'Name' },
  { field: 'amount', headerName: 'Amount', sortable: false, editable: true },
];

const getRowId = (row: TestRow): string => row.id;

describe('useAgGrid', () => {
  describe('column mapping', () => {
    it('maps port columns to AG Grid ColDef format', () => {
      const { result } = renderHook(() =>
        useAgGrid({ columns: testColumns, getRowId, sorting: undefined }),
      );

      expect(result.current.columnDefs).toHaveLength(2);
      expect(result.current.columnDefs[0]).toMatchObject({
        headerName: 'Name',
        sortable: true,
        editable: false,
      });
    });

    it('respects sortable and editable overrides', () => {
      const { result } = renderHook(() =>
        useAgGrid({ columns: testColumns, getRowId, sorting: undefined }),
      );

      expect(result.current.columnDefs[1]).toMatchObject({
        headerName: 'Amount',
        sortable: false,
        editable: true,
      });
    });

    it('maps width and flex properties', () => {
      const columns: readonly GridColumn<TestRow>[] = [
        { field: 'name', headerName: 'Name', width: 200, flex: 1 },
      ];

      const { result } = renderHook(() =>
        useAgGrid({ columns, getRowId, sorting: undefined }),
      );

      expect(result.current.columnDefs[0]).toMatchObject({
        width: 200,
        flex: 1,
      });
    });

    it('maps custom comparator to AG Grid comparator function', () => {
      const comparator = (a: string | number, b: string | number): number =>
        typeof a === 'number' && typeof b === 'number' ? a - b : 0;

      const columns: readonly GridColumn<TestRow>[] = [
        { field: 'amount', headerName: 'Amount', comparator },
      ];

      const { result } = renderHook(() =>
        useAgGrid({ columns, getRowId, sorting: undefined }),
      );

      const colDef = result.current.columnDefs.find(
        (column) => column.field === 'amount',
      );
      if (colDef === undefined) {
        throw new Error('amount column was not created');
      }

      expect(typeof colDef.comparator).toBe('function');
    });
  });

  describe('cell edit handler', () => {
    it('calls onCellEdit with rowId, field, and new value', () => {
      const onCellEdit =
        vi.fn<(rowId: string, field: string, value: string | number) => void>();
      const { result } = renderHook(() =>
        useAgGrid({
          columns: testColumns,
          getRowId,
          sorting: undefined,
          onCellEdit,
        }),
      );

      result.current.handleCellValueChanged({
        data: { id: 'row-1', name: 'Updated', amount: 100 },
        colDef: { field: 'name' },
      });

      expect(onCellEdit).toHaveBeenCalledWith('row-1', 'name', 'Updated');
    });

    it('does not call onCellEdit when callback is undefined', () => {
      const { result } = renderHook(() =>
        useAgGrid({ columns: testColumns, getRowId, sorting: undefined }),
      );

      expect(() => {
        result.current.handleCellValueChanged({
          data: { id: 'row-1', name: 'Updated', amount: 100 },
          colDef: { field: 'name' },
        });
      }).not.toThrow();
    });
  });

  describe('sort handler', () => {
    it('calls onSortChange with field and direction', () => {
      const onSortChange =
        vi.fn<
          (
            sort:
              | { readonly field: string; readonly direction: 'asc' | 'desc' }
              | undefined,
          ) => void
        >();
      const { result } = renderHook(() =>
        useAgGrid({
          columns: testColumns,
          getRowId,
          sorting: undefined,
          onSortChange,
        }),
      );

      result.current.handleSortChanged({
        api: {
          getColumnState: () => [{ colId: 'amount', sort: 'asc' }],
        },
      });

      expect(onSortChange).toHaveBeenCalledWith({
        field: 'amount',
        direction: 'asc',
      });
    });

    it('calls onSortChange with undefined when no sort active', () => {
      const onSortChange =
        vi.fn<
          (
            sort:
              | { readonly field: string; readonly direction: 'asc' | 'desc' }
              | undefined,
          ) => void
        >();
      const { result } = renderHook(() =>
        useAgGrid({
          columns: testColumns,
          getRowId,
          sorting: undefined,
          onSortChange,
        }),
      );

      result.current.handleSortChanged({
        api: { getColumnState: () => [] },
      });

      expect(onSortChange).toHaveBeenCalledWith(undefined);
    });
  });

  describe('selection handler', () => {
    it('calls onSelectionChange with selected row ids', () => {
      const onSelectionChange =
        vi.fn<(selectedIds: readonly string[]) => void>();
      const { result } = renderHook(() =>
        useAgGrid({
          columns: testColumns,
          getRowId,
          sorting: undefined,
          onSelectionChange,
        }),
      );

      result.current.handleSelectionChanged({
        api: {
          getSelectedRows: () => [
            { id: 'row-1', name: 'A', amount: 10 },
            { id: 'row-3', name: 'C', amount: 30 },
          ],
        },
      });

      expect(onSelectionChange).toHaveBeenCalledWith(['row-1', 'row-3']);
    });
  });
});
