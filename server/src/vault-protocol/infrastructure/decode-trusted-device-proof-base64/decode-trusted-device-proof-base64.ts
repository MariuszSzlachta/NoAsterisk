import { vaultProtocolBase64Pattern } from '@vault-protocol/infrastructure/base64-pattern';

export const decodeTrustedDeviceProofBase64 = (
  value: string,
  maxBytes: number,
): Uint8Array => {
  if (
    value.length > Math.ceil((maxBytes * 4) / 3) ||
    !vaultProtocolBase64Pattern.test(value)
  ) {
    throw new Error('Invalid trusted-device proof');
  }

  const bytes = new Uint8Array(Buffer.from(value, 'base64'));
  if (bytes.length > maxBytes) {
    throw new Error('Invalid trusted-device proof');
  }

  return bytes;
};
