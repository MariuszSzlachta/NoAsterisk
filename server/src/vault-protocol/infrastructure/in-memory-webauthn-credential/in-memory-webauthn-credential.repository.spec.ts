import { InMemoryWebauthnCredentialRepository } from '@vault-protocol/infrastructure/in-memory-webauthn-credential';
import { createWebauthnCredentialFixture } from '@vault-protocol/infrastructure/in-memory-webauthn-credential/create-webauthn-credential-fixture';

describe('InMemoryWebauthnCredentialRepository', () => {
  it('creates immutable copies and returns only active credentials', async () => {
    const repository = new InMemoryWebauthnCredentialRepository();
    const fixture = createWebauthnCredentialFixture();
    const credential = {
      ...fixture,
      publicKey: fixture.publicKey.slice(),
      transports: [...fixture.transports],
    };
    await repository.create(credential);

    const stored = await repository.findActiveByCredentialId('credential-1');
    expect(stored).toMatchObject({
      userId: 'user-1',
      credentialId: 'credential-1',
      counter: 0,
      supportsPrf: true,
      transports: ['internal'],
    });
    expect(stored?.publicKey).not.toBe(credential.publicKey);
    expect(stored?.publicKey).toEqual(new Uint8Array([1, 2, 3]));
    expect(stored?.transports).not.toBe(credential.transports);
    await expect(repository.listActiveByUserId('user-1')).resolves.toHaveLength(
      1,
    );
    await expect(repository.listActiveByUserId('other-user')).resolves.toEqual(
      [],
    );
  });

  it('rejects duplicate credential IDs and updates counters', async () => {
    const repository = new InMemoryWebauthnCredentialRepository();
    const credential = createWebauthnCredentialFixture();
    await repository.create(credential);

    await expect(repository.create(credential)).rejects.toThrow(
      'WebAuthn credential already exists',
    );
    await expect(
      repository.updateCounter('credential-1', 7),
    ).resolves.toBeUndefined();
    await expect(
      repository.findActiveByCredentialId('credential-1'),
    ).resolves.toMatchObject({
      counter: 7,
    });
    await expect(repository.updateCounter('missing', 1)).rejects.toThrow(
      'WebAuthn credential not found',
    );
  });

  it('revokes only credentials belonging to the requested user', async () => {
    const repository = new InMemoryWebauthnCredentialRepository();
    const credential = createWebauthnCredentialFixture();
    await repository.create(credential);

    await repository.revoke('other-user', 'credential-1');
    await expect(
      repository.findActiveByCredentialId('credential-1'),
    ).resolves.toBeDefined();

    await repository.revoke('user-1', 'credential-1');
    await expect(
      repository.findActiveByCredentialId('credential-1'),
    ).resolves.toBeUndefined();
    await expect(repository.listActiveByUserId('user-1')).resolves.toEqual([]);
    await expect(repository.updateCounter('credential-1', 8)).rejects.toThrow(
      'WebAuthn credential not found',
    );
  });
});
