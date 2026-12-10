import { disableSchema } from '@vault-protocol/presentation/vault-security.controller/disable-schema';

describe('disableSchema', () => {
  it('rejects a request that does not confirm recovery', () => {
    expect(
      disableSchema.safeParse({
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
        deviceEnvelope: 'opaque-envelope',
        recoveryConfirmed: false,
      }).success,
    ).toBe(false);
  });
});
