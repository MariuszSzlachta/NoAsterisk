import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AgGridAdapter } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter';
import type { DataGridProps } from '#shared/adapters/grid/ports/types';

const { agGridMock } = vi.hoisted(() => ({
  agGridMock: vi.fn<(props: object) => null>(() => null),
}));

vi.mock('ag-grid-react', () => ({ AgGridReact: agGridMock }));

interface TestRow {
  readonly id: string;
}

const getRowId = (row: TestRow): string => row.id;

describe('AgGridAdapter', () => {
  beforeEach(() => {
    agGridMock.mockClear();
  });

  it('passes the supplied rows and port options to AG Grid', () => {
    const row: TestRow = { id: 'row-1' };
    const props: DataGridProps<TestRow> = {
      rows: [row],
      columns: [{ field: 'id', headerName: 'Id' }],
      getRowId,
      rowSelection: 'single',
    };

    render(<AgGridAdapter {...props} />);

    expect(agGridMock).toHaveBeenCalledWith(
      expect.objectContaining({
        rowData: [row],
        rowSelection: { mode: 'singleRow' },
        pagination: false,
      }),
      {},
    );
  });
});
