import { afterEach, describe, expect, it } from 'vitest';

import { createPasskeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff/create-passkey-unlock-handoff';

const CONTEXT = {
  accountId: 'account-a',
  workspaceId: 'workspace-a',
  vaultId: 'vault-a',
  keyId: 'key-a',
  deviceId: 'device-a',
};

const createPrfKey = async (): Promise<CryptoKey> =>
  crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ]);

describe('createPasskeyUnlockHandoff', () => {
  const handoff = createPasskeyUnlockHandoff();

  afterEach(() => {
    handoff.clear();
  });

  it('consumes a matching handoff once and discards a context mismatch', async () => {
    const storedHandoff = {
      context: CONTEXT,
      credentialId: 'credential-a',
      prfKey: await createPrfKey(),
    };
    handoff.set(storedHandoff);

    expect(handoff.consume(CONTEXT)).toBe(storedHandoff);
    expect(handoff.consume(CONTEXT)).toBeUndefined();

    handoff.set(storedHandoff);
    expect(
      handoff.consume({ ...CONTEXT, deviceId: 'device-b' }),
    ).toBeUndefined();
    expect(handoff.consume(CONTEXT)).toBeUndefined();
  });
});
