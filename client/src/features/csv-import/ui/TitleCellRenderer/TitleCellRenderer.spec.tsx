import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { AnonymizationGridRow } from '#features/csv-import/ui/hooks/useAnonymizationGrid/types';
import { TitleCellRenderer } from '#features/csv-import/ui/TitleCellRenderer/TitleCellRenderer';

const row: AnonymizationGridRow = {
  id: 'row-1',
  date: '2026-01-01',
  title: 'Market purchase',
  amount: -42,
  currency: 'PLN',
  anonymizationStatus: 'safe',
  rowIndex: 0,
};

describe('TitleCellRenderer', () => {
  it('renders the transaction title from the cell value', () => {
    render(<TitleCellRenderer value={row.title} data={row} rowIndex={0} />);

    expect(screen.getByText('Market purchase')).toBeInTheDocument();
  });
});
