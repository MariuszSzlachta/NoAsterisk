import { beforeEach, describe, expect, it, vi } from 'vitest';

import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { createPasskeyPrfSalt } from '#shared/adapters/webauthn/passkey-prf-salt';

vi.mock('#shared/adapters/vault-protocol/vault-protocol', () => ({
  vaultProtocol: { canonicalize: vi.fn<() => string>(() => 'stable-context') },
}));

describe('createPasskeyPrfSalt', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hashes the canonical domain and vault context with SHA-256', async () => {
    const salt = await createPasskeyPrfSalt({
      accountId: 'account-a',
      workspaceId: 'workspace-a',
      vaultId: 'vault-a',
      deviceId: 'device-a',
    });

    expect(salt).toEqual(
      new Uint8Array(
        await crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode('stable-context'),
        ),
      ),
    );
    expect(vi.mocked(vaultProtocol.canonicalize)).toHaveBeenCalledWith({
      domain: 'budgetflow/passkey-prf-salt/v1',
      accountId: 'account-a',
      workspaceId: 'workspace-a',
      vaultId: 'vault-a',
      deviceId: 'device-a',
    });
  });
});
