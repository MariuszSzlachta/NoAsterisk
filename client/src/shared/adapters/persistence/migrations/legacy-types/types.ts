import type {
  EncryptedRecordEnvelope,
  ImportProfileRecord,
  PersistenceCollection,
} from '#shared/adapters/persistence/ports';

export interface LegacyCategoryInfo {
  readonly id: string;
  readonly label: string;
  readonly color: string;
}

export interface LegacyRuleRecord {
  readonly id: string;
  readonly keyword: string;
  readonly matcherType: 'Contains' | 'Exact';
  readonly categoryId: string;
  readonly priority: number;
  readonly createdAt: string;
}

export type LegacyBudgetPeriodRecord =
  | { readonly type: 'monthly' }
  | { readonly type: 'yearly' }
  | {
      readonly type: 'custom';
      readonly dateFrom: string;
      readonly dateTo: string;
    };

export interface LegacyRolloverRecord {
  readonly amount: number;
  readonly targetType: 'same_budget' | 'savings_budget';
  readonly targetBudgetId: string;
}

export interface LegacyPeriodHistoryRecord {
  readonly id: string;
  readonly budgetId: string;
  readonly periodFrom: string;
  readonly periodTo: string;
  readonly limitAmount: number;
  readonly spentAmount: number;
  readonly remainingAmount: number;
  readonly closedAt: string;
  readonly rollover: LegacyRolloverRecord | null;
}

export interface LegacyStoredTransaction {
  readonly id: string;
  readonly date: string;
  readonly description: string;
  readonly amount: number;
  readonly currency: string;
  readonly categoryId?: string;
  readonly accountName?: string;
  readonly contentHash: string;
  readonly batchId: string;
  readonly importedAt: string;
  readonly budgetId?: string;
}

export interface LegacyBudgetRecordBase {
  readonly id: string;
  readonly workspaceId: string;
  readonly name: string;
  readonly color: string;
  readonly limitAmount: number;
  readonly limitCurrency: string;
  readonly categoryIds: ReadonlyArray<string>;
  readonly createdAt: string;
  readonly isArchived: boolean;
}

export type LegacyBudgetRecord =
  | (LegacyBudgetRecordBase & {
      readonly budgetType: 'standard';
      readonly period: LegacyBudgetPeriodRecord;
    })
  | (LegacyBudgetRecordBase & {
      readonly budgetType: 'savings';
      readonly period: null;
    });

export type LegacyRecord =
  | LegacyBudgetRecord
  | LegacyCategoryInfo
  | ImportProfileRecord
  | LegacyPeriodHistoryRecord
  | LegacyRuleRecord
  | LegacyStoredTransaction;

export interface LegacySource<TRecord extends object = LegacyRecord> {
  readonly key: string;
  readonly collection: Exclude<PersistenceCollection, 'sentinel'>;
  readonly stateField: string;
  readonly validator: (value: object) => value is TRecord;
}

export interface ValidatedLegacySource<TRecord extends object = LegacyRecord> {
  readonly source: LegacySource<TRecord>;
  readonly records: ReadonlyArray<TRecord>;
}

export interface EncryptedLegacySource<TRecord extends object = LegacyRecord> {
  readonly source: LegacySource<TRecord>;
  readonly envelopes: ReadonlyArray<EncryptedRecordEnvelope>;
}

export interface LegacyMigrationResult {
  readonly status: 'complete' | 'skipped' | 'invalid';
  readonly warning?: string;
}
