import { encodeTrustedDeviceQr } from '#shared/adapters/vault-protocol/trusted-device-qr/encode-trusted-device-qr';
import { parseTrustedDeviceQr } from '#shared/adapters/vault-protocol/trusted-device-qr/parse-trusted-device-qr';
import { renderTrustedDeviceQr } from '#shared/adapters/vault-protocol/trusted-device-qr/render-trusted-device-qr';

export const trustedDeviceQr = Object.freeze({
  encode: encodeTrustedDeviceQr,
  parse: parseTrustedDeviceQr,
  render: renderTrustedDeviceQr,
});
