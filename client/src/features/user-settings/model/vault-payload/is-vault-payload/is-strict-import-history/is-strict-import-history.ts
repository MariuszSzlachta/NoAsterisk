import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import { isNonNegativeInteger } from '#features/user-settings/model/vault-payload/is-vault-payload/is-non-negative-integer';
import { isValidDateString } from '#features/user-settings/model/vault-payload/is-vault-payload/is-valid-date-string';
import type { VaultImportHistoryRecord } from '#features/user-settings/model/vault-payload/types';
import { isRecord } from '#shared/lib/is-record';
import { recordGuards } from '#shared/lib/record-guards';

export const isStrictImportHistory = (
  value: object,
): value is VaultImportHistoryRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'batchId') &&
  typeof value.batchId === 'string' &&
  value.batchId.trim().length > 0 &&
  recordGuards.hasString(value, 'fileName') &&
  typeof value.fileName === 'string' &&
  value.fileName.trim().length > 0 &&
  typeof value.completedAt === 'string' &&
  isValidDateString(value.completedAt) &&
  typeof value.acceptedCount === 'number' &&
  isNonNegativeInteger(value.acceptedCount) &&
  typeof value.duplicateCount === 'number' &&
  isNonNegativeInteger(value.duplicateCount) &&
  typeof value.rejectedCount === 'number' &&
  isNonNegativeInteger(value.rejectedCount) &&
  hasOnlyKeys(value, [
    'batchId',
    'fileName',
    'completedAt',
    'acceptedCount',
    'duplicateCount',
    'rejectedCount',
  ]);
