import {
  parseSignedTrustedRequest,
  parseSignedTrustedResponse,
  type SignedTrustedRequest,
  type SignedTrustedResponse,
} from '#shared/adapters/vault-protocol/signed-trusted-enrollment';
import { signedTrustedQrFormat } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/constants';
import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const parseSignedTrustedQr = (
  text: string,
): SignedTrustedRequest | SignedTrustedResponse => {
  if (new TextEncoder().encode(text).length > signedTrustedQrFormat.maxBytes) {
    throw new Error('Invalid trusted-device QR');
  }

  const value = parseJsonValue(text);
  if (!isJsonObject(value)) {
    throw new Error('Invalid trusted-device QR');
  }

  if ('transferRequest' in value) {
    return parseSignedTrustedRequest(value);
  }

  return parseSignedTrustedResponse(value);
};
