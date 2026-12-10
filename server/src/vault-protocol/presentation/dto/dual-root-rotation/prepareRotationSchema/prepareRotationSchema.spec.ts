import { prepareRotationSchema } from '@vault-protocol/presentation/dto/dual-root-rotation/prepareRotationSchema';

describe('prepareRotationSchema', () => {
  it('accepts a bounded device-wrap preparation payload', () => {
    expect(
      prepareRotationSchema.safeParse({
        vaultId: '12345678-1234-4234-8234-123456789abc',
        deviceId: 'device-1',
        currentKeyId: 'key-1',
        nextKeyId: 'key-2',
        nextRecoveryPublicKey: 'a'.repeat(64),
        signingPublicKey: '{}',
        envelopePurpose: 'device-wrap',
        envelope: '{}',
      }).success,
    ).toBe(true);
  });
});
