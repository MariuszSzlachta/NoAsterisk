import { trustedDeviceProofConstants } from '@vault-protocol/infrastructure/trusted-device-proof-constants';

describe('trustedDeviceProofConstants', () => {
  it('keeps the trusted-device proof protocol identifiers and limits', () => {
    expect(trustedDeviceProofConstants).toEqual({
      domain: 'budgetflow/trusted-device-qr/v1',
      kind: 'budgetflow/trusted-device-qr',
      formatVersion: 1,
      maxIdLength: 128,
      maxCiphertextLength: 44_000,
      maxSignatureLength: 512,
    });
  });
});
