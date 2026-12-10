import type {
  TrustedDeviceRequest,
  TrustedDeviceResponse,
} from '#shared/adapters/vault-protocol/trusted-device-enrollment';
import { MAX_QR_TEXT_BYTES } from '#shared/adapters/vault-protocol/trusted-device-qr/max-qr-text-bytes';

export const encodeTrustedDeviceQr = (
  value: TrustedDeviceRequest | TrustedDeviceResponse,
): string => {
  const text = JSON.stringify(value);
  if (new TextEncoder().encode(text).length > MAX_QR_TEXT_BYTES) {
    throw new Error('Trusted-device QR payload exceeds protocol limit');
  }

  return text;
};
