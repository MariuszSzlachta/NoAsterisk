import { isCredentialDeviceType } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/is-credential-device-type/is-credential-device-type';

describe('isCredentialDeviceType', () => {
  it('recognizes the single-device value', () => {
    expect(isCredentialDeviceType('singleDevice')).toBe(true);
  });

  it('recognizes the multi-device value', () => {
    expect(isCredentialDeviceType('multiDevice')).toBe(true);
  });

  it('rejects unknown and absent values', () => {
    expect(isCredentialDeviceType('unknown')).toBe(false);
    expect(isCredentialDeviceType(null)).toBe(false);
  });
});
