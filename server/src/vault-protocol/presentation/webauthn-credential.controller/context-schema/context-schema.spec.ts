import { contextSchema } from '@vault-protocol/presentation/webauthn-credential.controller/context-schema';

describe('contextSchema', () => {
  it('accepts vault and device context without account overrides', () => {
    expect(
      contextSchema.safeParse({
        vaultId: 'vault-1',
        deviceId: 'device-1',
      }).success,
    ).toBe(true);
    expect(
      contextSchema.safeParse({
        vaultId: 'vault-1',
        deviceId: 'device-1',
        accountId: 'other',
      }).success,
    ).toBe(false);
  });
});
