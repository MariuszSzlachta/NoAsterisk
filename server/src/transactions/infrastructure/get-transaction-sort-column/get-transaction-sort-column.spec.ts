import { transactions } from '@shared/infrastructure/database/schema';
import { getTransactionSortColumn } from '@transactions/infrastructure/get-transaction-sort-column';

describe('getTransactionSortColumn', () => {
  it('maps date to its database column', () => {
    expect(getTransactionSortColumn('date')).toBe(transactions.date);
  });

  it('maps amount to its database column', () => {
    expect(getTransactionSortColumn('amount')).toBe(transactions.amount);
  });

  it('maps type to its database column', () => {
    expect(getTransactionSortColumn('type')).toBe(transactions.type);
  });

  it('maps createdAt to its database column', () => {
    expect(getTransactionSortColumn('createdAt')).toBe(transactions.createdAt);
  });
});
