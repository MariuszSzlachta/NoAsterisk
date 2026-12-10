import { passkeyAssertionSchema } from '@vault-protocol/presentation/passkey-auth.controller/assertion-schema';
import { passkeyAuthInputLimits } from '@vault-protocol/presentation/passkey-auth.controller/passkey-auth-input-limits';

describe('passkeyAssertionSchema', () => {
  const assertion = {
    id: 'credential-1',
    rawId: 'cmF3',
    type: 'public-key',
    response: {
      clientDataJSON: 'Y2xpZW50',
      authenticatorData: 'YXV0aA',
      signature: 'c2ln',
    },
  };

  it('accepts the passkey assertion wire shape', () => {
    expect(passkeyAssertionSchema.safeParse(assertion).success).toBe(true);
  });

  it('rejects incorrect discriminants and unknown fields', () => {
    expect(
      passkeyAssertionSchema.safeParse({
        ...assertion,
        type: 'password',
      }).success,
    ).toBe(false);
    expect(
      passkeyAssertionSchema.safeParse({ ...assertion, userId: 'user-1' })
        .success,
    ).toBe(false);
  });

  it('rejects a credential identifier beyond the protocol limit', () => {
    expect(
      passkeyAssertionSchema.safeParse({
        ...assertion,
        id: 'a'.repeat(passkeyAuthInputLimits.credentialId + 1),
      }).success,
    ).toBe(false);
  });
});
