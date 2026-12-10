import { isJsonArray } from '@shared/infrastructure/is-json-array';
import { isJsonObject } from '@shared/application/is-json-object';
import type { JsonValue } from '@shared/types/json-value';
import { compareJsonKeys } from '@shared/infrastructure/canonicalize-json-value/compare-json-keys';

export const canonicalizeJsonValue = (
  value: JsonValue,
  compareKeys: (left: string, right: string) => number = compareJsonKeys,
): JsonValue => {
  if (isJsonArray(value)) {
    return value.map((entry) => canonicalizeJsonValue(entry, compareKeys));
  }

  if (!isJsonObject(value)) {
    return value;
  }

  const entries = Object.keys(value)
    .toSorted(compareKeys)
    .map((key): readonly [string, JsonValue] => {
      const entry = value[key];
      if (entry === undefined) {
        throw new Error('Invalid JSON object property');
      }

      return [key, canonicalizeJsonValue(entry, compareKeys)];
    });

  return Object.fromEntries(entries);
};
