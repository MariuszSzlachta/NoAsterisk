import { enableSchema } from '@vault-protocol/presentation/vault-security.controller/enable-schema';

describe('enableSchema', () => {
  it('accepts a confirmed passkey envelope for the stated vault scope', () => {
    expect(
      enableSchema.safeParse({
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
        passkeyEnvelope: 'opaque-envelope',
        recoveryConfirmed: true,
      }).success,
    ).toBe(true);
  });
});
