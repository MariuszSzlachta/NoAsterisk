import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import { isValidDateString } from '#features/user-settings/model/vault-payload/is-vault-payload/is-valid-date-string';
import type { VaultTransactionRecord } from '#features/user-settings/model/vault-payload/types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isStrictTransaction = (
  value: object,
): value is VaultTransactionRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  typeof value.date === 'string' &&
  isValidDateString(value.date) &&
  recordGuards.hasString(value, 'description') &&
  recordGuards.hasFiniteNumber(value, 'amount') &&
  recordGuards.hasString(value, 'currency') &&
  recordGuards.hasString(value, 'contentHash') &&
  recordGuards.hasString(value, 'batchId') &&
  typeof value.importedAt === 'string' &&
  isValidDateString(value.importedAt) &&
  recordGuards.isOptionalString(value, 'categoryId') &&
  recordGuards.isOptionalString(value, 'accountName') &&
  recordGuards.isOptionalString(value, 'budgetId') &&
  hasOnlyKeys(value, [
    'id',
    'date',
    'description',
    'amount',
    'currency',
    'categoryId',
    'accountName',
    'contentHash',
    'batchId',
    'importedAt',
    'budgetId',
  ]);
