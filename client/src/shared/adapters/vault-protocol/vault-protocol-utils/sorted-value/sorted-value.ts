import { isJsonArray } from '#shared/lib/is-json-array';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonValue } from '#shared/types/json-value';

export const sortedValue = (value: JsonValue): JsonValue => {
  if (isJsonArray(value)) {
    return value.map(sortedValue);
  }

  if (!isJsonObject(value)) {
    return value;
  }

  return Object.fromEntries(
    Object.keys(value)
      .toSorted()
      .map((key): readonly [string, JsonValue] => [
        key,
        sortedValue(value[key] ?? null),
      ]),
  );
};
