import { TransactionType } from '@budget/domain';
import { WORKSPACE_A } from '@transactions/application/__test-helpers__/transaction.builders/workspace-a';
import { buildTransaction } from '@transactions/application/__test-helpers__/transaction.builders/build-transaction';

describe('buildTransaction', () => {
  it('provides deterministic defaults and applies supplied overrides', () => {
    const transaction = buildTransaction({
      id: 'fixture-transaction',
      workspaceId: 'fixture-workspace',
      amount: 125,
      type: TransactionType.Income,
    });

    expect(transaction.id).toBe('fixture-transaction');
    expect(transaction.workspaceId).toBe('fixture-workspace');
    expect(transaction.money.amount).toBe(125);
    expect(transaction.type).toBe(TransactionType.Income);

    const defaults = buildTransaction();

    expect(defaults.workspaceId).toBe(WORKSPACE_A);
    expect(defaults.type).toBe(TransactionType.Expense);
    expect(defaults.date.toISOString()).toBe('2025-01-15T00:00:00.000Z');
  });
});
