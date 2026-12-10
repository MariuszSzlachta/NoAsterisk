import { authenticationSchema } from '@vault-protocol/presentation/webauthn-credential.controller/authentication-schema';

describe('authenticationSchema', () => {
  it('accepts a public-key assertion with an optional user handle', () => {
    expect(
      authenticationSchema.safeParse({
        vaultId: 'vault-1',
        deviceId: 'device-1',
        challenge: 'challenge-123456',
        assertion: {
          id: 'credential-1',
          rawId: 'cmF3',
          type: 'public-key',
          response: {
            clientDataJSON: 'Y2xpZW50',
            authenticatorData: 'YXV0aA',
            signature: 'c2ln',
            userHandle: 'dXNlcg',
          },
        },
      }).success,
    ).toBe(true);
  });
});
