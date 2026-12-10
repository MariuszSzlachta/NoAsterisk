import { Money, Transaction, TransactionType } from '@budget/domain';
import { WORKSPACE_A } from '@transactions/application/__test-helpers__/transaction.builders/workspace-a';

export const buildTransaction = (
  overrides: Partial<{
    readonly id: string;
    readonly workspaceId: string;
    readonly accountId: string;
    readonly amount: number;
    readonly currency: string;
    readonly type: TransactionType;
    readonly description: string;
  }> = {},
): Transaction =>
  new Transaction(
    overrides.id ?? 'tx-1',
    overrides.workspaceId ?? WORKSPACE_A,
    overrides.accountId ?? 'acc-1',
    Money.of(overrides.amount ?? 100, overrides.currency ?? 'PLN'),
    overrides.type ?? TransactionType.Expense,
    [],
    overrides.description ?? 'Test transaction',
    new Date('2025-01-15'),
    new Date('2025-01-15'),
  );
