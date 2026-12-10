import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';
import type { JsonObject } from '#shared/types/json-value';

export const parseVaultEnvelope = (serialized: string): JsonObject => {
  const parsed = parseJsonValue(serialized);
  if (!isJsonObject(parsed)) {
    throw new Error('Invalid vault envelope');
  }

  return parsed;
};
