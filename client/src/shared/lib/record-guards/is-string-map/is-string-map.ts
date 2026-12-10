import { isRecord } from '#shared/lib/is-record';

export const isStringMap = <TValue>(
  value: TValue,
): value is TValue & Readonly<Record<string, string>> =>
  isRecord(value) &&
  Object.values(value).every((entry) => typeof entry === 'string');
