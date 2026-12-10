import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { vaultProtocolBase64Pattern } from '#shared/adapters/vault-protocol/vault-protocol-utils/base64';

export const fromBase64 = (
  value: string,
  maxBytes: number = vaultProtocolConstants.maxCiphertextBytes,
): Uint8Array<ArrayBuffer> => {
  if (
    value.length > Math.ceil((maxBytes * 4) / 3) + 4 ||
    !vaultProtocolBase64Pattern.test(value)
  ) {
    throw new Error('Invalid base64 encoding');
  }

  const decoded = atob(value);
  if (decoded.length > maxBytes) {
    throw new Error('Decoded value is too large');
  }

  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
};
