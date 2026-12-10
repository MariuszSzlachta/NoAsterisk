import type { RecordWithValues } from '#shared/lib/record-guards/types';

export const hasFiniteNumber = <TValue>(
  record: RecordWithValues<TValue>,
  key: string,
): boolean => typeof record[key] === 'number' && Number.isFinite(record[key]);
