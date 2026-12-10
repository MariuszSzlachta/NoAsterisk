import { type PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  StoredTransaction,
  TransactionFilters,
  TransactionSort,
} from '#features/transactions/model/types';
import { useTransactionsStore } from '#features/transactions/store/useTransactionsStore';
import { useTransactionGrid } from '#features/transactions/ui/hooks/useTransactionGrid';

const mockUseTransactionFilters = vi.hoisted(() =>
  vi.fn<
    () => {
      readonly filters: TransactionFilters;
      readonly sort: TransactionSort;
      readonly page: number;
      readonly pageSize: number;
      readonly setPage: (page: number) => void;
    }
  >(),
);

vi.mock('#features/transactions/ui/hooks/useTransactionFilters', () => ({
  useTransactionFilters: mockUseTransactionFilters,
}));

const TRANSACTIONS: ReadonlyArray<StoredTransaction> = [
  {
    id: 'later',
    date: '2026-06-02',
    description: 'Market - Groceries',
    amount: -20,
    currency: 'PLN',
    contentHash: 'hash-later',
    batchId: 'batch-a',
    importedAt: '2026-06-03T00:00:00.000Z',
  },
  {
    id: 'earlier',
    date: '2026-06-01',
    description: 'Cafe - Coffee',
    amount: -8,
    currency: 'PLN',
    contentHash: 'hash-earlier',
    batchId: 'batch-a',
    importedAt: '2026-06-03T00:00:00.000Z',
  },
];

describe('useTransactionGrid', () => {
  beforeEach(() => {
    useTransactionsStore.setState({ transactions: TRANSACTIONS });
    mockUseTransactionFilters.mockReturnValue({
      filters: {},
      sort: { field: 'date', direction: 'asc' },
      page: 1,
      pageSize: 1,
      setPage: vi.fn<(page: number) => void>(),
    });
  });

  afterEach(() => {
    useTransactionsStore.setState({ transactions: [] });
  });

  it('sorts transactions and returns the requested page', () => {
    const wrapper = ({ children }: PropsWithChildren): React.JSX.Element => (
      <MemoryRouter>{children}</MemoryRouter>
    );
    const { result } = renderHook(() => useTransactionGrid(), { wrapper });

    expect(result.current.page.items.map((row) => row.id)).toEqual(['earlier']);
    expect(result.current.page.total).toBe(2);
    expect(result.current.allItems.map((row) => row.id)).toEqual([
      'earlier',
      'later',
    ]);
  });
});
