import { isJsonObject } from '@shared/application/is-json-object';
import type { JsonObject, JsonValue } from '@shared/types/json-value';

export const isPublicP256Jwk = (
  value: JsonValue | undefined,
): value is JsonObject & JsonWebKey =>
  isJsonObject(value) &&
  value.kty === 'EC' &&
  value.crv === 'P-256' &&
  typeof value.x === 'string' &&
  typeof value.y === 'string' &&
  !('d' in value);
