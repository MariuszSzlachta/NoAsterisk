import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AmountCellRenderer } from '#features/csv-import/ui/AnonymizationStep/AmountCellRenderer';
import type { AnonymizationGridRow } from '#features/csv-import/ui/hooks/useAnonymizationGrid/types';
import type { CellRendererParams } from '#shared/adapters/grid';

const row: AnonymizationGridRow = {
  id: 'row-1',
  date: '2026-01-01',
  title: 'Market',
  amount: -125.5,
  currency: 'PLN',
  anonymizationStatus: 'safe',
  rowIndex: 0,
};

const createParams = (
  value: CellRendererParams<AnonymizationGridRow>['value'],
): CellRendererParams<AnonymizationGridRow> => ({
  value,
  data: row,
  rowIndex: 0,
});

describe('AmountCellRenderer', () => {
  it('formats negative and positive amounts with a sign', () => {
    const { rerender } = render(
      <AmountCellRenderer {...createParams(-125.5)} />,
    );

    expect(screen.getByText('−125,50')).toBeInTheDocument();

    rerender(<AmountCellRenderer {...createParams(42)} />);
    expect(screen.getByText('+42,00')).toBeInTheDocument();
  });

  it('shows a placeholder for non-finite or non-numeric values', () => {
    const { rerender } = render(
      <AmountCellRenderer {...createParams(Number.NaN)} />,
    );

    expect(screen.getByText('—')).toBeInTheDocument();

    rerender(<AmountCellRenderer {...createParams('not an amount')} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
