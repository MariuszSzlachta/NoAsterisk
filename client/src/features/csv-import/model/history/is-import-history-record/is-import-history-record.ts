import type { ImportHistoryRecord } from '#features/csv-import/model/history/types';
import { isRecord } from '#shared/lib/is-record';

/** Validates persisted JSON from browser storage before treating it as history. */
export const isImportHistoryRecord = <TValue>(
  value: TValue,
): value is TValue & ImportHistoryRecord => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.batchId === 'string' &&
    value.batchId.trim().length > 0 &&
    typeof value.fileName === 'string' &&
    value.fileName.trim().length > 0 &&
    typeof value.completedAt === 'string' &&
    value.completedAt.trim().length > 0 &&
    Number.isFinite(Date.parse(value.completedAt)) &&
    typeof value.acceptedCount === 'number' &&
    Number.isInteger(value.acceptedCount) &&
    value.acceptedCount >= 0 &&
    typeof value.duplicateCount === 'number' &&
    Number.isInteger(value.duplicateCount) &&
    value.duplicateCount >= 0 &&
    typeof value.rejectedCount === 'number' &&
    Number.isInteger(value.rejectedCount) &&
    value.rejectedCount >= 0
  );
};
