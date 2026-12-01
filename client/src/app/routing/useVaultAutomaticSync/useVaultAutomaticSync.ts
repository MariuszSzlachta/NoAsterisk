import { useEffect, useSyncExternalStore } from 'react';
import { useCategoriesStore } from '#model/category';
import { useRulesStore } from '#model/rule';
import { useTransactionsStore } from '#model/transaction';

import {
  useBudgetsStore,
  usePeriodHistoryStore,
} from '#features/budgets/store';
import { useImportHistoryStore } from '#features/csv-import/store/useImportHistoryStore';
import { synchronizeVault } from '#features/user-settings/api/synchronize-vault';
import { useVaultSyncRecovery } from '#features/user-settings/store/useVaultSyncRecovery';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';

const AUTO_SYNC_DEBOUNCE_MS = 750;

export const useVaultAutomaticSync = (enabled: boolean): void => {
  const transactions = useTransactionsStore((state) => state.transactions);
  const rules = useRulesStore((state) => state.rules);
  const categories = useCategoriesStore((state) => state.categories);
  const budgets = useBudgetsStore((state) => state.budgets);
  const periodHistory = usePeriodHistoryStore((state) => state.history);
  const importHistory = useImportHistoryStore((state) => state.history);
  const syncMetadata = useSyncExternalStore(
    persistenceSyncMetadata.subscribe,
    persistenceSyncMetadata.get,
    persistenceSyncMetadata.get,
  );

  useEffect(() => {
    if (!enabled || !syncMetadata.isDirty) return;
    const timeout = window.setTimeout(() => {
      const generation = encryptedPersistence.getGeneration();
      void synchronizeVault()
        .then((result) => {
          if (generation !== encryptedPersistence.getGeneration()) return;
          useVaultSyncRecovery
            .getState()
            .setNotice(
              result.status === 'recovery-required'
                ? { generation, revision: result.snapshot.revision }
                : undefined,
            );
        })
        .catch(() => {
          // The dirty marker is intentionally retained. The next local change,
          // retry or explicit settings action can safely attempt the same CAS.
        });
    }, AUTO_SYNC_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [
    enabled,
    syncMetadata.isDirty,
    syncMetadata.observedRevision,
    transactions,
    rules,
    categories,
    budgets,
    periodHistory,
    importHistory,
  ]);
};
