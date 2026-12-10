import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  TransactionPage,
  TransactionViewModel,
} from '#features/transactions/model/types';
import { TransactionGrid } from '#features/transactions/ui/TransactionGrid';

interface MockUseTransactionGridResult {
  readonly page: TransactionPage;
  readonly allItems: readonly TransactionViewModel[];
  readonly handlePageChange: (newPage: number) => void;
  readonly handlePageSizeChange: (size: number) => void;
}

const mockUseTransactionGrid = vi.hoisted(() =>
  vi.fn<() => MockUseTransactionGridResult>(),
);

vi.mock('#features/transactions/ui/hooks/useTransactionGrid', () => ({
  useTransactionGrid: mockUseTransactionGrid,
}));

vi.mock('#shared/adapters/grid', () => ({
  DataGrid: () => null,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const TRANSACTION: TransactionViewModel = {
  id: 'transaction-42',
  date: '2026-12-01',
  dateFormatted: '2026-12-01',
  merchant: 'Market',
  description: 'Groceries',
  amount: 1250,
  currency: 'PLN',
  type: 'expense',
  categoryLabel: 'Food',
};

const GRID_RESULT: MockUseTransactionGridResult = {
  page: {
    items: [TRANSACTION],
    total: 1,
    totalFiltered: 1,
    page: 1,
    pageSize: 20,
    totalPages: 1,
  },
  allItems: [TRANSACTION],
  handlePageChange: vi.fn<(newPage: number) => void>(),
  handlePageSizeChange: vi.fn<(size: number) => void>(),
};

describe('TransactionGrid', () => {
  beforeEach(() => {
    mockUseTransactionGrid.mockReturnValue(GRID_RESULT);
  });

  it('reports mobile transaction selection changes', () => {
    const handleSelectionChange = vi.fn<(ids: readonly string[]) => void>();

    render(<TransactionGrid onSelectionChange={handleSelectionChange} />);

    const checkbox = screen.getByRole('checkbox', { name: 'Zaznacz Market' });
    fireEvent.click(checkbox);

    expect(handleSelectionChange).toHaveBeenLastCalledWith(['transaction-42']);
    fireEvent.click(checkbox);
    expect(handleSelectionChange).toHaveBeenLastCalledWith([]);
  });
});
