import { describe, it, expect } from 'vitest';
import { buildTransaction } from '#domain/transaction/transaction.entity/testing/build-transaction';
import type { TransactionFixtureFields } from '#domain/transaction/transaction.entity/testing/build-transaction';
import { Money } from '#domain/transaction/money.vo';
import { TransactionType } from '#domain/transaction/transaction-type';
describe('buildTransaction', () => {
  it('builds a valid isolated aggregate with deterministic defaults', () => {
    const first = buildTransaction();
    const second = buildTransaction();
    expect(first.workspaceId).toBe('ws-001');
    expect(first).not.toBe(second);
  });
  it('preserves every explicit override, including zero balances and empty selections', () => {
    const fields: TransactionFixtureFields = {
      id: 'transaction-2',
      workspaceId: 'workspace-2',
      accountId: 'account-2',
      money: Money.of(0, 'EUR'),
      type: TransactionType.Income,
      categoryIds: [],
      description: 'Override',
      date: new Date('2026-12-02'),
      createdAt: new Date('2026-12-02'),
      contentHash: 'hash',
      balance: 0,
      budgetId: 'budget-2',
    };
    expect(buildTransaction(fields)).toMatchObject(fields);
  });
});
