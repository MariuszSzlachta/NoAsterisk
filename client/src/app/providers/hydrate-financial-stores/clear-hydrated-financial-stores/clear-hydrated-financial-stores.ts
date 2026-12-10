import { useRulesStore } from '#features/admin-rules/store/useRulesStore';
import { useBudgetsStore } from '#features/budgets/store/useBudgetsStore';
import { usePeriodHistoryStore } from '#features/budgets/store/usePeriodHistoryStore';
import { useCategoriesStore } from '#features/categories';
import { useImportHistoryStore } from '#features/csv-import/store/useImportHistoryStore';
import { useTransactionsStore } from '#features/transactions';

export const clearHydratedFinancialStores = (): void => {
  useTransactionsStore.getState().replaceTransactions([]);
  useRulesStore.setState({ rules: [] });
  useBudgetsStore.setState({ budgets: [] });
  usePeriodHistoryStore.setState({ history: [] });
  useCategoriesStore.getState().replaceCategories([]);
  useImportHistoryStore.setState({ history: [] });
};
