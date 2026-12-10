import { decodeTrustedDeviceProofBase64 } from '@vault-protocol/infrastructure/decode-trusted-device-proof-base64';

describe('decodeTrustedDeviceProofBase64', () => {
  it('decodes an in-limit base64 value', () => {
    expect(decodeTrustedDeviceProofBase64('AQID', 3)).toEqual(
      new Uint8Array([1, 2, 3]),
    );
  });

  it('rejects invalid and over-limit base64 values', () => {
    expect(() => decodeTrustedDeviceProofBase64('!', 12)).toThrow(
      'Invalid trusted-device proof',
    );
    expect(() => decodeTrustedDeviceProofBase64('AQID', 2)).toThrow(
      'Invalid trusted-device proof',
    );
  });
});
