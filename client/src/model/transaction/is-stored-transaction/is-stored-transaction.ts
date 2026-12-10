import type { StoredTransaction } from '#model/transaction/types';

import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

interface StoredTransactionGuard {
  (value: object): value is StoredTransaction;
  <TValue>(value: TValue): value is TValue & StoredTransaction;
}

export const isStoredTransaction: StoredTransactionGuard = <TValue>(
  value: TValue,
): value is TValue & StoredTransaction =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  recordGuards.hasString(value, 'date') &&
  recordGuards.hasString(value, 'description') &&
  recordGuards.hasFiniteNumber(value, 'amount') &&
  recordGuards.hasString(value, 'currency') &&
  recordGuards.hasString(value, 'contentHash') &&
  recordGuards.hasString(value, 'batchId') &&
  recordGuards.hasString(value, 'importedAt') &&
  recordGuards.isOptionalString(value, 'categoryId') &&
  recordGuards.isOptionalString(value, 'accountName') &&
  recordGuards.isOptionalString(value, 'budgetId');
