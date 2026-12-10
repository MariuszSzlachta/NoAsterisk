import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const isJsonRecord = (
  value: JsonValue | undefined,
): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
