import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import type { BudgetTransactionInput } from '#features/budgets/model/types/budget-transaction-input';
import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';
import { useAssignTransaction } from '#features/budgets/ui/hooks/useAssignTransaction/useAssignTransaction';

const budget: BudgetRecord = {
  id: 'budget-1',
  workspaceId: 'workspace-1',
  name: 'Groceries',
  color: 'green',
  limitAmount: 500,
  limitCurrency: 'PLN',
  categoryIds: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  isArchived: false,
  budgetType: 'standard',
  period: { type: 'custom', dateFrom: '2020-01-01', dateTo: '2035-12-31' },
};

const transactions: readonly BudgetTransactionInput[] = [
  {
    id: 'transaction-1',
    date: '2026-01-10',
    description: 'Market purchase',
    amount: -42,
    currency: 'PLN',
  },
  {
    id: 'transaction-2',
    date: '2026-01-11',
    description: 'Already assigned',
    amount: -15,
    currency: 'PLN',
    budgetId: 'budget-2',
  },
];

describe('useAssignTransaction', () => {
  beforeEach(() => {
    useBudgetsStore.setState({ budgets: [budget] });
  });

  it('selects only available transactions and reports assignment', () => {
    const onClose = vi.fn<() => void>();
    const onAssignTransactions =
      vi.fn<(transactionIds: readonly string[], budgetId: string) => void>();
    const { result } = renderHook(() =>
      useAssignTransaction({
        budgetId: 'budget-1',
        onClose,
        transactions,
        onAssignTransactions,
      }),
    );

    expect(result.current.unassignedTransactions).toEqual([transactions[0]]);

    act(() => {
      result.current.handleSelectAll();
    });
    expect(result.current.hasSelection).toBe(true);
    expect(result.current.selectedIds).toEqual(new Set(['transaction-1']));

    act(() => {
      result.current.handleAssign();
    });

    expect(onAssignTransactions).toHaveBeenCalledWith(
      ['transaction-1'],
      'budget-1',
    );
    expect(onClose).toHaveBeenCalledOnce();
    expect(result.current.hasSelection).toBe(false);
  });
});
