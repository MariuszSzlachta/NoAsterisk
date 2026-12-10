import { describe, it, expect } from 'vitest';
import { isTransactionType } from '#domain/transaction/transaction-type.guard';
import { TransactionType } from '#domain/transaction/transaction-type';
describe('isTransactionType', () => {
  it.each(Object.values(TransactionType))(
    'accepts supported transaction type %s',
    (type) => {
      expect(isTransactionType(type)).toBe(true);
    },
  );
  it.each(['', 'INVALID', 'income', ' Income', 'Expense '])(
    'rejects unsupported persisted type %s',
    (type) => {
      expect(isTransactionType(type)).toBe(false);
    },
  );
});
