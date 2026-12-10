import { afterEach, describe, expect, it } from 'vitest';

import { vaultCollectionBridge } from '#app/lib/vault-collection-bridge';
import { useRulesStore } from '#features/admin-rules';
import { useBudgetsStore, usePeriodHistoryStore } from '#features/budgets';
import { useCategoriesStore } from '#features/categories';
import { useImportHistoryStore } from '#features/csv-import';
import { useTransactionsStore } from '#features/transactions';
import { createVaultPayload } from '#features/user-settings';

const clearCollections = (): void => {
  useTransactionsStore.setState({ transactions: [] });
  useRulesStore.setState({ rules: [] });
  useCategoriesStore.setState({ categories: [] });
  useBudgetsStore.setState({ budgets: [] });
  usePeriodHistoryStore.setState({ history: [] });
  useImportHistoryStore.getState().setHistory([]);
};

afterEach(clearCollections);

describe('vaultCollectionBridge', () => {
  it('publishes a complete restored snapshot to every in-memory collection', () => {
    const payload = createVaultPayload({
      transactions: [],
      rules: [],
      categories: [],
      budgets: [],
      periodHistory: [],
      importHistory: [],
    });

    vaultCollectionBridge.publish(payload);

    expect(useTransactionsStore.getState().transactions).toEqual([]);
    expect(useRulesStore.getState().rules).toEqual([]);
    expect(useCategoriesStore.getState().categories).toEqual([]);
    expect(useBudgetsStore.getState().budgets).toEqual([]);
    expect(usePeriodHistoryStore.getState().history).toEqual([]);
    expect(useImportHistoryStore.getState().history).toEqual([]);
  });
});
