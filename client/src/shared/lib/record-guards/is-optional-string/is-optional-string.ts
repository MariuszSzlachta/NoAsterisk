import type { RecordWithValues } from '#shared/lib/record-guards/types';

export const isOptionalString = <TValue>(
  record: RecordWithValues<TValue>,
  key: string,
): boolean => record[key] === undefined || typeof record[key] === 'string';
