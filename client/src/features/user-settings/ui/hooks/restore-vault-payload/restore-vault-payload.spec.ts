import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createStore } from 'zustand/vanilla';

import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import {
  createVaultPayload,
  type DecryptedVaultPayload,
  type RestorableVaultPayload,
  type VaultPayload,
  type VaultRecords,
} from '#features/user-settings/model/vault-payload';
import { captureVaultRestoreScope as captureVaultRestoreScopeWithCollections } from '#features/user-settings/ui/hooks/capture-vault-restore-scope';
import type { VaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope/types';
import { restoreVaultPayload as restoreVaultPayloadWithCollections } from '#features/user-settings/ui/hooks/restore-vault-payload';
import { persistenceSyncMetadata } from '#shared/adapters/persistence';
import { encryptedPersistence } from '#shared/adapters/persistence/session';

const buildPayload = (): VaultPayload =>
  createVaultPayload({
    transactions: [],
    rules: [],
    categories: [],
    budgets: [],
    periodHistory: [],
    importHistory: [],
  });

const collectionStore = createStore<VaultRecords>()(() => ({
  transactions: [],
  rules: [],
  categories: [],
  budgets: [],
  periodHistory: [],
  importHistory: [],
}));

const collections: VaultCollectionBridge = {
  useRecords: collectionStore.getState,
  getRecords: collectionStore.getState,
  publish: (payload: RestorableVaultPayload): void => {
    collectionStore.setState({
      transactions: payload.transactions,
      rules: payload.rules,
      ...(payload.schemaVersion === 1
        ? {
            categories: payload.categories,
            budgets: payload.budgets,
            periodHistory: payload.periodHistory,
            importHistory: payload.importHistory,
          }
        : {}),
    });
  },
};

const captureVaultRestoreScope = (): VaultRestoreScope =>
  captureVaultRestoreScopeWithCollections(collections);
const restoreVaultPayload = (
  payload: DecryptedVaultPayload,
  scope?: VaultRestoreScope,
  acknowledgement?: Parameters<typeof restoreVaultPayloadWithCollections>[3],
): Promise<void> =>
  restoreVaultPayloadWithCollections(
    payload,
    collections,
    scope,
    acknowledgement,
  );

const useTransactionsStore = {
  setState: collectionStore.setState,
  getState: () => ({ transactions: collectionStore.getState().transactions }),
};
const useRulesStore = {
  setState: collectionStore.setState,
  getState: () => ({ rules: collectionStore.getState().rules }),
};
const useCategoriesStore = {
  setState: collectionStore.setState,
  getState: () => ({ categories: collectionStore.getState().categories }),
};
const useBudgetsStore = {
  setState: collectionStore.setState,
  getState: () => ({ budgets: collectionStore.getState().budgets }),
};
const usePeriodHistoryStore = {
  setState: (state: { readonly history: VaultRecords['periodHistory'] }) => {
    collectionStore.setState({ periodHistory: state.history });
  },
  getState: () => ({ history: collectionStore.getState().periodHistory }),
};
const useImportHistoryStore = {
  getState: () => ({
    history: collectionStore.getState().importHistory,
    setHistory: (history: VaultRecords['importHistory']): void => {
      collectionStore.setState({ importHistory: history });
    },
  }),
};

const seedStaleStores = (): void => {
  useTransactionsStore.setState({
    transactions: [
      {
        id: 'stale-tx',
        date: '2026-01-01',
        description: 'Stale',
        amount: -1,
        currency: 'PLN',
        contentHash: 'stale-hash',
        batchId: 'stale-batch',
        importedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
  });
  useRulesStore.setState({
    rules: [
      {
        id: 'stale-rule',
        keyword: 'STALE',
        matcherType: 'Contains',
        categoryId: 'stale-category',
        priority: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
  });
  useCategoriesStore.setState({
    categories: [{ id: 'stale-category', label: 'Stale', color: '#000000' }],
  });
  useBudgetsStore.setState({
    budgets: [
      {
        id: 'stale-budget',
        workspaceId: 'stale-workspace',
        name: 'Stale',
        color: '#000000',
        limitAmount: 1,
        limitCurrency: 'PLN',
        categoryIds: [],
        createdAt: '2026-01-01T00:00:00.000Z',
        isArchived: false,
        budgetType: 'savings',
        period: null,
      },
    ],
  });
  usePeriodHistoryStore.setState({
    history: [
      {
        id: 'stale-period',
        budgetId: 'stale-budget',
        periodFrom: '2026-01-01',
        periodTo: '2026-01-31',
        limitAmount: 1,
        spentAmount: 1,
        remainingAmount: 0,
        closedAt: '2026-02-01T00:00:00.000Z',
        rollover: null,
      },
    ],
  });
  useImportHistoryStore.getState().setHistory([
    {
      batchId: 'stale-batch',
      fileName: 'stale.csv',
      completedAt: '2026-01-01T00:00:00.000Z',
      acceptedCount: 0,
      duplicateCount: 0,
      rejectedCount: 0,
    },
  ]);
};

describe('restoreVaultPayload', () => {
  beforeEach(() => {
    persistenceSyncMetadata.setNamespace('restore-test');
    vi.spyOn(encryptedPersistence, 'isUnlocked').mockReturnValue(true);
    vi.spyOn(encryptedPersistence, 'getGeneration').mockReturnValue(1);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    useTransactionsStore.setState({ transactions: [] });
    useRulesStore.setState({ rules: [] });
    useCategoriesStore.setState({ categories: [] });
    useBudgetsStore.setState({ budgets: [] });
    usePeriodHistoryStore.setState({ history: [] });
    useImportHistoryStore.getState().setHistory([]);
  });

  it('clears every persisted collection when the complete snapshot is empty', async () => {
    seedStaleStores();
    const replaceCollections = vi
      .spyOn(encryptedPersistence, 'replaceCollections')
      .mockImplementation((_writes, publication) => {
        publication?.assertCurrent();
        persistenceSyncMetadata.markDirty();
        publication?.publish(persistenceSyncMetadata.get().mutationVersion);
        return Promise.resolve();
      });

    await restoreVaultPayload(buildPayload());

    expect(replaceCollections).toHaveBeenCalledOnce();
    expect(replaceCollections.mock.calls[0]?.[0]).toEqual([
      { collection: 'transactions', records: [] },
      { collection: 'rules', records: [] },
      { collection: 'categories', records: [] },
      { collection: 'budgets', records: [] },
      { collection: 'period-history', records: [] },
      { collection: 'import-history', records: [] },
    ]);
    expect(useTransactionsStore.getState().transactions).toEqual([]);
    expect(useRulesStore.getState().rules).toEqual([]);
    expect(useCategoriesStore.getState().categories).toEqual([]);
    expect(useBudgetsStore.getState().budgets).toEqual([]);
    expect(usePeriodHistoryStore.getState().history).toEqual([]);
    expect(useImportHistoryStore.getState().history).toEqual([]);
  });

  it('does not write or mutate stores when validation rejects a legacy snapshot', async () => {
    seedStaleStores();
    const replaceCollections = vi
      .spyOn(encryptedPersistence, 'replaceCollections')
      .mockResolvedValue(undefined);

    await expect(
      restoreVaultPayload({
        schemaVersion: 0,
        createdAt: '',
        transactions: [{ id: 'invalid-only' }],
        rules: [],
        categories: [],
        budgets: [],
        periodHistory: [],
        importHistory: [],
      }),
    ).rejects.toThrow('validation');

    expect(replaceCollections).not.toHaveBeenCalled();
    expect(useTransactionsStore.getState().transactions[0]?.id).toBe(
      'stale-tx',
    );
    expect(useBudgetsStore.getState().budgets[0]?.id).toBe('stale-budget');
  });

  it('migrates valid legacy transactions and rules without clearing newer collections', async () => {
    seedStaleStores();
    const replaceCollections = vi
      .spyOn(encryptedPersistence, 'replaceCollections')
      .mockImplementation((_writes, publication) => {
        publication?.assertCurrent();
        persistenceSyncMetadata.markDirty();
        publication?.publish(persistenceSyncMetadata.get().mutationVersion);
        return Promise.resolve();
      });

    await restoreVaultPayload({
      schemaVersion: 0,
      createdAt: '',
      transactions: [
        {
          id: 'legacy-tx',
          date: '2026-01-01',
          description: 'Legacy merchant',
          amount: -20,
          currency: 'PLN',
          contentHash: 'legacy-hash',
          batchId: 'legacy-batch',
          importedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      rules: [
        {
          id: 'legacy-rule',
          keyword: 'SHOP',
          matcherType: 'Contains',
          categoryId: 'legacy-category',
          priority: 1,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      categories: [],
      budgets: [],
      periodHistory: [],
      importHistory: [],
    });

    const writes = replaceCollections.mock.calls[0]?.[0];
    expect(writes?.map(({ collection }) => collection)).toEqual([
      'transactions',
      'rules',
    ]);
    expect(writes?.every(({ records }) => Array.isArray(records))).toBe(true);
    expect(useTransactionsStore.getState().transactions[0]?.id).toBe(
      'legacy-tx',
    );
    expect(useRulesStore.getState().rules[0]?.id).toBe('legacy-rule');
    expect(useCategoriesStore.getState().categories[0]?.id).toBe(
      'stale-category',
    );
    expect(useBudgetsStore.getState().budgets[0]?.id).toBe('stale-budget');
  });

  it('does not publish plaintext when the session changes during the persistence await', async () => {
    seedStaleStores();
    const scope = captureVaultRestoreScope();
    vi.spyOn(encryptedPersistence, 'replaceCollections').mockImplementation(
      (_writes, publication) => {
        persistenceSyncMetadata.markDirty();
        vi.mocked(encryptedPersistence.getGeneration).mockReturnValue(2);
        publication?.publish(persistenceSyncMetadata.get().mutationVersion);
        return Promise.resolve();
      },
    );
    await expect(restoreVaultPayload(buildPayload(), scope)).rejects.toThrow(
      'publication scope',
    );
    expect(useTransactionsStore.getState().transactions[0]?.id).toBe(
      'stale-tx',
    );
  });

  it('does not replace newer local state when the user edits while restore is prepared', async () => {
    const scope = captureVaultRestoreScope();
    seedStaleStores();
    const replace = vi.spyOn(encryptedPersistence, 'replaceCollections');
    await expect(restoreVaultPayload(buildPayload(), scope)).rejects.toThrow(
      'Vault changed',
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it('acknowledges only the mutation version produced by its own replacement', async () => {
    vi.spyOn(encryptedPersistence, 'replaceCollections').mockImplementation(
      (_writes, publication) => {
        publication?.assertCurrent();
        persistenceSyncMetadata.markDirty();
        publication?.publish(persistenceSyncMetadata.get().mutationVersion);
        return Promise.resolve();
      },
    );
    const scope = captureVaultRestoreScope();
    await restoreVaultPayload(buildPayload(), scope, {
      revision: 100,
      createdAt: '2026-09-12T00:00:00.000Z',
      envelopeHash: 'restored',
    });
    expect(persistenceSyncMetadata.get()).toMatchObject({
      mutationVersion: scope.mutationVersion + 1,
      isDirty: false,
      observedRevision: 100,
    });
  });
});
