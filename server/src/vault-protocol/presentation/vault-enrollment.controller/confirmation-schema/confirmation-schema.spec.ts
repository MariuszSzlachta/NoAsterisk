import { confirmationSchema } from '@vault-protocol/presentation/vault-enrollment.controller/confirmation-schema';

describe('confirmationSchema', () => {
  it('rejects request fields outside the confirmation contract', () => {
    expect(
      confirmationSchema.safeParse({
        challenge: 'challenge',
        deviceId: 'device-1',
        vaultId: '00000000-0000-0000-0000-000000000001',
        keyId: 'key-1',
        recoverySeed: 'private',
      }).success,
    ).toBe(false);
  });
});
