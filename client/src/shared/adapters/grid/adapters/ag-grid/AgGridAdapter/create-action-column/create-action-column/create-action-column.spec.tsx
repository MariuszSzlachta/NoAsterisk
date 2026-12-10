import { describe, expect, it } from 'vitest';

import { createActionColumn } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/create-action-column/create-action-column';

interface TestRow {
  readonly id: string;
}

describe('createActionColumn', () => {
  it('creates a non-sortable action column with the expected width', () => {
    const column = createActionColumn<TestRow>([
      { label: 'Open', onClick: () => undefined },
    ]);

    expect(column).toMatchObject({
      colId: 'actions',
      width: 48,
      maxWidth: 48,
      sortable: false,
      suppressNavigable: true,
    });
  });
});
