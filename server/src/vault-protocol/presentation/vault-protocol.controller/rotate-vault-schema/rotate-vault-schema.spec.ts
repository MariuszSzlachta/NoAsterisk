import { rotateVaultSchema } from '@vault-protocol/presentation/vault-protocol.controller/rotate-vault-schema';

describe('rotateVaultSchema', () => {
  it('accepts a device-wrapped vault rotation request', () => {
    expect(
      rotateVaultSchema.safeParse({
        vaultId: 'vault-1',
        deviceId: 'device-1',
        currentKeyId: 'key-1',
        nextKeyId: 'key-2',
        envelopePurpose: 'device-wrap',
        envelope: 'opaque-envelope',
        recoveryConfirmed: true,
        idempotencyKey: 'rotation-1',
      }).success,
    ).toBe(true);
  });
});
