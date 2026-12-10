import type { LegacyStoredTransaction } from '#shared/adapters/persistence/migrations/legacy-types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isStoredTransaction = (
  value: object,
): value is LegacyStoredTransaction =>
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
