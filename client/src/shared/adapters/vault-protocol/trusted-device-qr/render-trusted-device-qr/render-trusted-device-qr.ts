import QRCode from 'qrcode';

import type {
  TrustedDeviceRequest,
  TrustedDeviceResponse,
} from '#shared/adapters/vault-protocol/trusted-device-enrollment';
import { encodeTrustedDeviceQr } from '#shared/adapters/vault-protocol/trusted-device-qr/encode-trusted-device-qr';

export const renderTrustedDeviceQr = async (
  value: TrustedDeviceRequest | TrustedDeviceResponse,
): Promise<string> =>
  QRCode.toString(encodeTrustedDeviceQr(value), {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 1,
  });
