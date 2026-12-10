import { challengeSchema } from '@vault-protocol/presentation/webauthn-challenge.controller/challenge-schema';

describe('challengeSchema', () => {
  it('accepts supported WebAuthn challenge types', () => {
    expect(
      challengeSchema.safeParse({
        vaultId: 'vault-1',
        deviceId: 'device-1',
        type: 'authentication',
      }).success,
    ).toBe(true);
    expect(
      challengeSchema.safeParse({
        vaultId: 'vault-1',
        deviceId: 'device-1',
        type: 'unknown',
      }).success,
    ).toBe(false);
  });
});
