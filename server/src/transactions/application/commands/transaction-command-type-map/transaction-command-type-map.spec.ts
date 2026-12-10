import { TransactionType } from '@budget/domain';
import { transactionCommandTypeMap } from '@transactions/application/commands/transaction-command-type-map';

describe('transactionCommandTypeMap', () => {
  it('maps every command transaction type to its domain value', () => {
    expect(transactionCommandTypeMap).toEqual({
      income: TransactionType.Income,
      expense: TransactionType.Expense,
      adjustment: TransactionType.Adjustment,
    });
  });
});
