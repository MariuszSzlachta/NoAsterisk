import { MAX_QR_TEXT_BYTES } from '#shared/adapters/vault-protocol/trusted-device-qr/max-qr-text-bytes';
import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';
import type { JsonObject } from '#shared/types/json-value';

export const parseTrustedDeviceQr = (value: string): JsonObject => {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    new TextEncoder().encode(value).length > MAX_QR_TEXT_BYTES
  ) {
    throw new Error('Invalid trusted-device QR payload');
  }

  const parsed = parseJsonValue(value);
  if (
    !isJsonObject(parsed) ||
    !('kind' in parsed) ||
    parsed.kind !== 'budgetflow/trusted-device-qr' ||
    !('formatVersion' in parsed) ||
    parsed.formatVersion !== 1
  ) {
    throw new Error('Invalid trusted-device QR payload');
  }

  return parsed;
};
