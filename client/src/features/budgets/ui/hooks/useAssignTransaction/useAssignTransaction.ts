import { useEffect, useState, type ChangeEvent } from 'react';
import { parseISO } from 'date-fns';

import { getPeriodRange } from '#features/budgets/model/get-period-range';
import type { BudgetTransactionInput } from '#features/budgets/model/types/budget-transaction-input';
import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';

// ─── Hook Interface ──────────────────────────────────────────────

interface UseAssignTransactionProps {
  readonly budgetId: string;
  readonly onClose: () => void;
  readonly transactions: readonly BudgetTransactionInput[];
  readonly onAssignTransactions: (
    transactionIds: readonly string[],
    budgetId: string,
  ) => void;
}

interface UseAssignTransactionReturn {
  readonly unassignedTransactions: readonly BudgetTransactionInput[];
  readonly selectedIds: ReadonlySet<string>;
  readonly searchQuery: string;
  readonly hasSelection: boolean;
  readonly handleToggleSelection: (txId: string) => void;
  readonly handleSelectAll: () => void;
  readonly handleDeselectAll: () => void;
  readonly handleSearchChange: (e: ChangeEvent<HTMLInputElement>) => void;
  readonly handleAssign: () => void;
  readonly filteredCount: number;
}

// ─── Hook ────────────────────────────────────────────────────────

export const useAssignTransaction = ({
  budgetId,
  onClose,
  transactions,
  onAssignTransactions,
}: UseAssignTransactionProps): UseAssignTransactionReturn => {
  const budgets = useBudgetsStore((s) => s.budgets);

  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [searchQuery, setSearchQuery] = useState('');

  const budget = budgets.find((b) => b.id === budgetId);
  const now = new Date();

  // Get unassigned transactions within budget's period
  const unassignedTransactions: readonly BudgetTransactionInput[] = (() => {
    if (!budget || budget.period === null) {
      return [];
    }

    const { from, to } = getPeriodRange(budget.period, now);
    return transactions.filter((tx) => {
      if (tx.budgetId !== undefined) {
        return false;
      }

      const txDate = parseISO(tx.date);
      return txDate >= from && txDate <= to;
    });
  })();

  // Apply search filter
  const filteredTransactions = searchQuery.trim()
    ? unassignedTransactions.filter((tx) =>
        tx.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : unassignedTransactions;

  // Clear selection when search filter changes (prevents stale selection)
  useEffect(() => {
    setSelectedIds(new Set());
  }, [searchQuery]);

  const hasSelection = selectedIds.size > 0;

  const handleToggleSelection = (txId: string): void => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(txId)) {
        next.delete(txId);
      } else {
        next.add(txId);
      }

      return next;
    });
  };

  const handleSelectAll = (): void => {
    setSelectedIds(new Set(filteredTransactions.map((tx) => tx.id)));
  };

  const handleDeselectAll = (): void => {
    setSelectedIds(new Set());
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(e.target.value);
  };

  const handleAssign = (): void => {
    if (selectedIds.size === 0) {
      return;
    }

    // Re-verify selected IDs still exist in unassigned transactions
    const validIds = Array.from(selectedIds).filter((id) =>
      unassignedTransactions.some((tx) => tx.id === id),
    );

    if (validIds.length === 0) {
      setSelectedIds(new Set());
      return;
    }

    onAssignTransactions(validIds, budgetId);
    setSelectedIds(new Set());
    onClose();
  };

  return {
    unassignedTransactions: filteredTransactions,
    selectedIds,
    searchQuery,
    hasSelection,
    handleToggleSelection,
    handleSelectAll,
    handleDeselectAll,
    handleSearchChange,
    handleAssign,
    filteredCount: filteredTransactions.length,
  };
};
