import { useEffect, useSyncExternalStore } from 'react';

import { AUTO_SYNC_DEBOUNCE_MS } from '#app/routing/useVaultAutomaticSync/constants';
import { useRulesStore } from '#features/admin-rules/store/useRulesStore';
import {
  useBudgetsStore,
  usePeriodHistoryStore,
} from '#features/budgets/store';
import { useCategoriesStore } from '#features/categories';
import { useImportHistoryStore } from '#features/csv-import/store/useImportHistoryStore';
import { useTransactionsStore } from '#features/transactions';
import type { VaultRecords } from '#features/user-settings';
import { synchronizeVault } from '#features/user-settings/api/synchronize-vault';
import { useVaultSyncRecovery } from '#features/user-settings/store/useVaultSyncRecovery';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';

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
    if (!enabled || !syncMetadata.isDirty) {
      return;
    }

    const records: VaultRecords = {
      transactions,
      rules,
      categories,
      budgets,
      periodHistory,
      importHistory,
    };

    const timeout = window.setTimeout(() => {
      const generation = encryptedPersistence.getGeneration();
      void synchronizeVault({ records })
        .then((result) => {
          if (generation !== encryptedPersistence.getGeneration()) {
            return;
          }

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
    return () => {
      window.clearTimeout(timeout);
    };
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
