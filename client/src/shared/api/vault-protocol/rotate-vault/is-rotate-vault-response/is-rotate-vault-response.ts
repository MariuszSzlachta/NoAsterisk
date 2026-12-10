import type { RotateVaultResponse } from '#shared/api/vault-protocol/rotate-vault/types';
import { isJsonObject } from '#shared/lib/is-json-object';
import type { JsonObject, JsonValue } from '#shared/types/json-value';

export const isRotateVaultResponse = (
  value: JsonValue | undefined,
): value is JsonObject & RotateVaultResponse =>
  isJsonObject(value) &&
  'status' in value &&
  value.status === 'rotated' &&
  'keyId' in value &&
  typeof value.keyId === 'string' &&
  value.keyId.length > 0 &&
  'revokedDeviceCount' in value &&
  typeof value.revokedDeviceCount === 'number' &&
  Number.isSafeInteger(value.revokedDeviceCount) &&
  value.revokedDeviceCount >= 0;
