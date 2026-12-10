import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { RowActionsCell } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/row-actions-cell/row-actions-cell';
import type { RowAction } from '#shared/adapters/grid/ports/types';

interface TestRow {
  readonly id: string;
}

const testRow: TestRow = { id: 'row-1' };

const createActions = (
  onClick: (selected: TestRow) => void,
): readonly RowAction<TestRow>[] => [{ label: 'Open', onClick }];

describe('RowActionsCell', () => {
  it('runs the chosen action with its row', () => {
    const onClick = vi.fn<(selected: TestRow) => void>();
    const actions = createActions(onClick);

    render(<RowActionsCell data={testRow} actions={actions} />);

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));

    expect(onClick).toHaveBeenCalledWith(testRow);
  });
});
