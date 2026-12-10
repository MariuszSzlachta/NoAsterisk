import type { JsonObject } from '#shared/types/json-value';

export const hasOnlyKeys = (
  value: JsonObject,
  keys: ReadonlyArray<string>,
): boolean => Object.keys(value).every((key) => keys.includes(key));
