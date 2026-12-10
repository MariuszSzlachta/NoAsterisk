import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonValue } from '#shared/types/json-value';

export const sortJsonValue = (value: JsonValue): JsonValue => {
  if (Array.isArray(value)) {
    return value.map(sortJsonValue);
  }

  if (isJsonObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .toSorted((left, right) => {
          if (left < right) {
            return -1;
          }

          if (left > right) {
            return 1;
          }

          return 0;
        })
        .map((key): readonly [string, JsonValue] => [
          key,
          sortJsonValue(value[key] ?? null),
        ]),
    );
  }

  return value;
};
