import type { RecordWithValues } from '#shared/lib/record-guards/types';

export const hasString = <TValue>(
  record: RecordWithValues<TValue>,
  key: string,
): boolean => typeof record[key] === 'string';
