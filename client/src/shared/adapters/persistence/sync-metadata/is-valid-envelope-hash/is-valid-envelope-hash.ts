import type { JsonValue } from '#shared/types/json-value';

export const isValidSyncEnvelopeHash = (
  value: JsonValue | undefined,
): value is string => typeof value === 'string' && value.length > 0;
