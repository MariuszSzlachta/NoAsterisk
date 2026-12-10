import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useCustomPagination } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/use-custom-pagination/use-custom-pagination';

describe('useCustomPagination', () => {
  it('slices custom pages and resets to the first page when page size changes', () => {
    const rows = ['one', 'two', 'three', 'four'];
    const { result } = renderHook(() =>
      useCustomPagination({ rows, pageSize: 2, paginationMode: 'custom' }),
    );

    expect(result.current.displayRows).toEqual(['one', 'two']);
    result.current.handlePageChange(2);
    expect(result.current.displayRows).toEqual(['three', 'four']);
    result.current.handlePageSizeChange(3);
    expect(result.current.currentPage).toBe(1);
    expect(result.current.displayRows).toEqual(['one', 'two', 'three']);
  });
});
