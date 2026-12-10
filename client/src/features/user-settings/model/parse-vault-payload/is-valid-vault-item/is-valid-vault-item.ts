import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const isValidVaultItem = (value: JsonValue): value is JsonObject =>
  isJsonObject(value) && 'id' in value && typeof value.id === 'string';
