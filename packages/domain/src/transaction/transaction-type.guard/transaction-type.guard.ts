import { TransactionType } from '#domain/transaction/transaction-type';
export const isTransactionType = (value: string): value is TransactionType =>
  Object.values<string>(TransactionType).includes(value);
