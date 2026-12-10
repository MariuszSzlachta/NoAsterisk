import type { JsonValue } from '#shared/types/json-value';

export const stringifyJsonValue = (
  value: object | JsonValue,
): string | undefined => JSON.stringify(value);
