import { parseJsonValue } from '@shared/application/parse-json-value';
import { stringifyJsonObject } from '@shared/infrastructure/stringify-json-object';
import type { JsonValue } from '@shared/types/json-value';

/** Serializes typed domain data through JSON and returns its storage-safe value. */
export const serializeJsonValue = (value: object): JsonValue => {
  const serialized = stringifyJsonObject(value);
  if (serialized === undefined) {
    throw new Error('Value cannot be represented as JSON');
  }

  const parsed = parseJsonValue(serialized);
  if (parsed === undefined) {
    throw new Error('Value cannot be represented as JSON');
  }

  return parsed;
};
