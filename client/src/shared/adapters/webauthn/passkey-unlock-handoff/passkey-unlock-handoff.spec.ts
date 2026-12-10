import { afterEach, describe, expect, it } from 'vitest';

import { passkeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff';

const CONTEXT = {
  accountId: 'account-a',
  workspaceId: 'workspace-a',
  vaultId: 'vault-a',
  keyId: 'key-a',
  deviceId: 'device-a',
};

describe('passkeyUnlockHandoff', () => {
  afterEach(() => {
    passkeyUnlockHandoff.clear();
  });

  it('exposes the shared one-use handoff used across adapter consumers', () => {
    const handoff = {
      context: CONTEXT,
      credentialId: 'credential-a',
      prfKey: undefined,
    };
    passkeyUnlockHandoff.set(handoff);

    expect(passkeyUnlockHandoff.consume(CONTEXT)).toBe(handoff);
    expect(passkeyUnlockHandoff.consume(CONTEXT)).toBeUndefined();
  });
});
