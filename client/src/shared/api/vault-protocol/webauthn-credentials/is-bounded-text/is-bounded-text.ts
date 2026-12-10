import type { JsonValue } from '#shared/types/json-value';

export const isBoundedText = (
  value: JsonValue | undefined,
  max: number,
): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= max;
