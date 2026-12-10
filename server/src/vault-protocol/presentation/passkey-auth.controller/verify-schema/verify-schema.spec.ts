import { passkeyVerifySchema } from '@vault-protocol/presentation/passkey-auth.controller/verify-schema';

describe('passkeyVerifySchema', () => {
  const request = {
    email: 'member@example.com',
    challenge: 'challenge-value',
    assertion: {
      id: 'credential-1',
      rawId: 'cmF3',
      type: 'public-key',
      response: {
        clientDataJSON: 'Y2xpZW50',
        authenticatorData: 'YXV0aA',
        signature: 'c2ln',
      },
    },
  };

  it('accepts the complete passkey verification request', () => {
    expect(passkeyVerifySchema.safeParse(request).success).toBe(true);
  });

  it('rejects malformed assertions and unknown request fields', () => {
    expect(
      passkeyVerifySchema.safeParse({
        ...request,
        assertion: { ...request.assertion, type: 'password' },
      }).success,
    ).toBe(false);
    expect(
      passkeyVerifySchema.safeParse({ ...request, vaultId: 'vault-1' }).success,
    ).toBe(false);
  });
});
