import type { JsonValue } from '#shared/types/json-value';

export const isJsonArray = (
  value: JsonValue | undefined,
): value is ReadonlyArray<JsonValue> => Array.isArray(value);
