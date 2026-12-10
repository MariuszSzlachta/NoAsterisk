import type {
  LegacyBudgetRecord,
  LegacyBudgetRecordBase,
  LegacyCategoryInfo,
  LegacyPeriodHistoryRecord,
  LegacyRuleRecord,
  LegacyStoredTransaction,
} from '#shared/adapters/persistence/migrations/legacy-types';
import type { ImportProfileRecord } from '#shared/adapters/persistence/ports';

export const persistenceTestData = {
  createTransaction: (
    overrides: Partial<LegacyStoredTransaction> = {},
  ): LegacyStoredTransaction => ({
    id: 'tx-1',
    date: '2026-09-07',
    description: 'Secret merchant',
    amount: -42.5,
    currency: 'PLN',
    contentHash: 'hash-1',
    batchId: 'manual',
    importedAt: '2026-09-07T10:00:00.000Z',
    ...overrides,
  }),
  createRule: (
    overrides: Partial<LegacyRuleRecord> = {},
  ): LegacyRuleRecord => ({
    id: 'rule-1',
    keyword: 'LIDL',
    matcherType: 'Contains',
    categoryId: 'cat-1',
    priority: 1,
    createdAt: '2026-09-07T10:00:00.000Z',
    ...overrides,
  }),
  createCategory: (
    overrides: Partial<LegacyCategoryInfo> = {},
  ): LegacyCategoryInfo => ({
    id: 'cat-1',
    label: 'Food',
    color: '#fff',
    ...overrides,
  }),
  createBudget: (
    overrides: Partial<LegacyBudgetRecordBase> = {},
  ): LegacyBudgetRecord => ({
    id: 'budget-1',
    workspaceId: 'workspace-1',
    name: 'Food',
    color: '#fff',
    limitAmount: 1000,
    limitCurrency: 'PLN',
    categoryIds: ['cat-1'],
    createdAt: '2026-09-07T10:00:00.000Z',
    isArchived: false,
    budgetType: 'standard',
    period: { type: 'monthly' },
    ...overrides,
  }),
  createHistory: (
    overrides: Partial<LegacyPeriodHistoryRecord> = {},
  ): LegacyPeriodHistoryRecord => ({
    id: 'history-1',
    budgetId: 'budget-1',
    periodFrom: '2026-09-01',
    periodTo: '2026-09-30',
    limitAmount: 1000,
    spentAmount: 400,
    remainingAmount: 600,
    closedAt: '2026-09-30T10:00:00.000Z',
    rollover: null,
    ...overrides,
  }),
  createImportProfile: (
    overrides: Partial<ImportProfileRecord> = {},
  ): ImportProfileRecord => ({
    id: 'profile-1',
    name: 'Bank CSV',
    columnMapping: { date: 'Date' },
    createdAt: '2026-09-07T10:00:00.000Z',
    ...overrides,
  }),
};
