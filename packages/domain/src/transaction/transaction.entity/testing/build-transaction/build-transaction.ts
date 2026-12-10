import { Transaction } from '#domain/transaction/transaction.entity';
import { Money } from '#domain/transaction/money.vo';
import { TransactionType } from '#domain/transaction/transaction-type';
import type { TransactionFixtureFields } from '#domain/transaction/transaction.entity/testing/build-transaction';
export const buildTransaction = (
  overrides?: Partial<TransactionFixtureFields>,
): Transaction => {
  const validProps: TransactionFixtureFields = {
    id: 'tx-001',
    workspaceId: 'ws-001',
    accountId: 'acc-001',
    money: Money.of(100, 'PLN'),
    type: TransactionType.Expense,
    categoryIds: ['cat-1'],
    description: 'Zakupy BIEDRONKA',
    date: new Date('2026-01-15'),
    createdAt: new Date('2026-01-15T10:00:00Z'),
    contentHash: undefined,
    balance: undefined,
    budgetId: undefined,
  };
  return new Transaction(
    overrides?.id ?? validProps.id,
    overrides?.workspaceId ?? validProps.workspaceId,
    overrides?.accountId ?? validProps.accountId,
    overrides?.money ?? validProps.money,
    overrides?.type ?? validProps.type,
    overrides?.categoryIds ?? validProps.categoryIds,
    overrides?.description ?? validProps.description,
    overrides?.date ?? validProps.date,
    overrides?.createdAt ?? validProps.createdAt,
    'contentHash' in (overrides ?? {})
      ? overrides?.contentHash
      : validProps.contentHash,
    'balance' in (overrides ?? {}) ? overrides?.balance : validProps.balance,
    'budgetId' in (overrides ?? {}) ? overrides?.budgetId : validProps.budgetId,
  );
};
