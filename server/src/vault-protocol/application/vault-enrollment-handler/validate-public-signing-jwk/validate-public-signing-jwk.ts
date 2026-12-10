import { isJsonObject } from '@shared/application/is-json-object';
import type { JsonValue } from '@shared/types/json-value';

export const isPublicSigningJwk = (value: JsonValue | undefined): boolean => {
  if (!isJsonObject(value)) {
    return false;
  }

  return (
    value.kty === 'EC' &&
    value.crv === 'P-256' &&
    typeof value.x === 'string' &&
    typeof value.y === 'string' &&
    !('d' in value)
  );
};
