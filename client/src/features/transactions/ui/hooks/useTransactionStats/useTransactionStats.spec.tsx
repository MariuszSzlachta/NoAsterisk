import { type PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  StoredTransaction,
  TransactionFilters,
} from '#features/transactions/model/types';
import { useTransactionsStore } from '#features/transactions/store/useTransactionsStore';
import { useTransactionStats } from '#features/transactions/ui/hooks/useTransactionStats';

const mockUseTransactionFilters = vi.hoisted(() =>
  vi.fn<() => { readonly filters: TransactionFilters }>(),
);

vi.mock('#features/transactions/ui/hooks/useTransactionFilters', () => ({
  useTransactionFilters: mockUseTransactionFilters,
}));

const TRANSACTIONS: ReadonlyArray<StoredTransaction> = [
  {
    id: 'expense',
    date: '2026-06-02',
    description: 'Market - Groceries',
    amount: -20,
    currency: 'PLN',
    contentHash: 'hash-expense',
    batchId: 'batch-a',
    importedAt: '2026-06-03T00:00:00.000Z',
  },
  {
    id: 'income',
    date: '2026-06-01',
    description: 'Work - Salary',
    amount: 100,
    currency: 'PLN',
    categoryId: 'salary',
    contentHash: 'hash-income',
    batchId: 'batch-a',
    importedAt: '2026-06-03T00:00:00.000Z',
  },
];

describe('useTransactionStats', () => {
  beforeEach(() => {
    useTransactionsStore.setState({ transactions: TRANSACTIONS });
    mockUseTransactionFilters.mockReturnValue({ filters: {} });
  });

  afterEach(() => {
    useTransactionsStore.setState({ transactions: [] });
  });

  it('computes totals from the filtered transaction view models', () => {
    const wrapper = ({ children }: PropsWithChildren): React.JSX.Element => (
      <MemoryRouter>{children}</MemoryRouter>
    );
    const { result } = renderHook(() => useTransactionStats(), { wrapper });

    expect(result.current).toEqual({
      totalCount: 2,
      uncategorizedCount: 1,
      expenseSum: -20,
      incomeSum: 100,
    });
  });
});
