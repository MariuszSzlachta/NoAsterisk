import type { Transaction } from '#domain/transaction/transaction.entity';
export type TransactionFixtureFields = Pick<
  Transaction,
  | 'id'
  | 'workspaceId'
  | 'accountId'
  | 'money'
  | 'type'
  | 'categoryIds'
  | 'description'
  | 'date'
  | 'createdAt'
  | 'contentHash'
  | 'balance'
  | 'budgetId'
>;
