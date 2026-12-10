import type { JsonValue } from '#shared/types/json-value';

export const isValidSyncRevision = (
  value: JsonValue | undefined,
): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
