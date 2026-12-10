import { createWebauthnCredentialFixture } from '@vault-protocol/infrastructure/in-memory-webauthn-credential/create-webauthn-credential-fixture';

describe('createWebauthnCredentialFixture', () => {
  it('creates a synthetic PRF-capable credential with a zero counter', () => {
    const credential = createWebauthnCredentialFixture();

    expect(credential).toMatchObject({
      userId: 'user-1',
      credentialId: 'credential-1',
      counter: 0,
      transports: ['internal'],
      supportsPrf: true,
    });
    expect([...credential.publicKey]).toEqual([1, 2, 3]);
  });
});
