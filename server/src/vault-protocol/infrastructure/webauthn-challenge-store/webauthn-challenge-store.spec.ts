import { WebauthnChallengeStore } from '@vault-protocol/infrastructure/webauthn-challenge-store';

describe('WebauthnChallengeStore', () => {
  const input: Parameters<WebauthnChallengeStore['create']>[0] = {
    userId: 'user',
    vaultId: 'vault',
    deviceId: 'device',
    type: 'authentication',
  };

  it('creates a random short-lived challenge bound to its context', () => {
    const store = new WebauthnChallengeStore();
    const record = store.create(input, 1000);
    expect(record.challenge).toHaveLength(43);
    expect(store.consume(record.challenge, input, 1001)).toEqual(record);
  });

  it('is one-time, context-bound and expires', () => {
    const store = new WebauthnChallengeStore();
    const record = store.create(input, 1000);
    store.consume(record.challenge, input, 1001);
    expect(() => store.consume(record.challenge, input, 1001)).toThrow(
      'Invalid WebAuthn challenge',
    );
    const next = store.create(input, 1000);
    expect(() =>
      store.consume(next.challenge, { ...input, deviceId: 'other' }, 1001),
    ).toThrow('Invalid WebAuthn challenge');
    const expired = store.create(input, 1000);
    expect(() => store.consume(expired.challenge, input, 61_001)).toThrow(
      'Invalid WebAuthn challenge',
    );
  });

  it('supports account login challenges without vault scope', () => {
    const store = new WebauthnChallengeStore();
    const login: Parameters<WebauthnChallengeStore['create']>[0] = {
      userId: 'user',
      deviceId: 'auth-passkey-login',
      type: 'login',
    };
    const record = store.create(login, 1000);
    expect(store.consume(record.challenge, login, 1001)).toEqual(record);
  });

  it('rejects unknown challenges with the established error', () => {
    const store = new WebauthnChallengeStore();
    expect(() => store.consume('unknown', input, 1000)).toThrow(
      new Error('Invalid WebAuthn challenge'),
    );
  });

  it.each([
    {
      userId: 'other',
      vaultId: 'vault',
      deviceId: 'device',
      type: 'authentication',
    },
    {
      userId: 'user',
      vaultId: 'other',
      deviceId: 'device',
      type: 'authentication',
    },
    {
      userId: 'user',
      vaultId: 'vault',
      deviceId: 'device',
      type: 'registration',
    },
  ] satisfies readonly Parameters<WebauthnChallengeStore['consume']>[1][])(
    'rejects a challenge with mismatched user, vault or type',
    (context) => {
      const store = new WebauthnChallengeStore();
      const record = store.create(input, 1000);
      expect(() => store.consume(record.challenge, context, 1001)).toThrow(
        new Error('Invalid WebAuthn challenge'),
      );
    },
  );

  it('accepts a challenge at its expiration instant', () => {
    const store = new WebauthnChallengeStore();
    const record = store.create(input, 1000);
    expect(store.consume(record.challenge, input, 61_000)).toEqual(record);
  });
});
