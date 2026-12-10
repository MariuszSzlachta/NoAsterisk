import { finalizeSchema } from '@vault-protocol/presentation/vault-enrollment.controller/finalize-schema';

describe('finalizeSchema', () => {
  it('accepts the enrollment transcript and optional trusted-device proof', () => {
    expect(
      finalizeSchema.safeParse({
        challenge: 'challenge',
        deviceId: 'device-1',
        vaultId: '00000000-0000-4000-8000-000000000001',
        keyId: 'key-1',
        deviceEnvelope: '{}',
        signingPublicKey: '{}',
        trustedDeviceProof: '{}',
      }).success,
    ).toBe(true);
  });
});
