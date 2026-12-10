import { useMemo } from 'react';

import { useRulesStore } from '#features/admin-rules';
import { useBudgetsStore, usePeriodHistoryStore } from '#features/budgets';
import { useCategoriesStore } from '#features/categories';
import { useImportHistoryStore } from '#features/csv-import';
import { useTransactionsStore } from '#features/transactions';
import type {
  RestorableVaultPayload,
  VaultCollectionBridge,
} from '#features/user-settings';

export const vaultCollectionBridge: VaultCollectionBridge = {
  useRecords: () => {
    const transactions = useTransactionsStore((state) => state.transactions);
    const rules = useRulesStore((state) => state.rules);
    const categories = useCategoriesStore((state) => state.categories);
    const budgets = useBudgetsStore((state) => state.budgets);
    const periodHistory = usePeriodHistoryStore((state) => state.history);
    const importHistory = useImportHistoryStore((state) => state.history);
    return useMemo(
      () => ({
        transactions,
        rules,
        categories,
        budgets,
        periodHistory,
        importHistory,
      }),
      [transactions, rules, categories, budgets, periodHistory, importHistory],
    );
  },
  getRecords: () => ({
    transactions: useTransactionsStore.getState().transactions,
    rules: useRulesStore.getState().rules,
    categories: useCategoriesStore.getState().categories,
    budgets: useBudgetsStore.getState().budgets,
    periodHistory: usePeriodHistoryStore.getState().history,
    importHistory: useImportHistoryStore.getState().history,
  }),
  publish: (payload: RestorableVaultPayload): void => {
    useTransactionsStore.getState().replaceTransactions(payload.transactions);
    useRulesStore.setState({ rules: payload.rules });
    if (payload.schemaVersion === 1) {
      useCategoriesStore.getState().replaceCategories(payload.categories);
      useBudgetsStore.setState({ budgets: payload.budgets });
      usePeriodHistoryStore.setState({ history: payload.periodHistory });
      useImportHistoryStore.getState().setHistory(payload.importHistory);
    }
  },
};
