import { isTrustedDeviceProofId } from '@vault-protocol/infrastructure/is-trusted-device-proof-id';

describe('isTrustedDeviceProofId', () => {
  it('accepts a non-empty id within the protocol limit', () => {
    expect(isTrustedDeviceProofId('device-1')).toBe(true);
  });

  it('rejects empty, oversized and non-string values', () => {
    expect(isTrustedDeviceProofId('')).toBe(false);
    expect(isTrustedDeviceProofId('x'.repeat(129))).toBe(false);
    expect(isTrustedDeviceProofId(42)).toBe(false);
  });
});
