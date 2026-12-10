import { describe, expect, it, vi } from 'vitest';

import { vaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony';
import type {
  VaultPasskeyContext,
  VaultPasskeyResult,
} from '#shared/adapters/webauthn/vault-passkey-ceremony/types';

const mockRun = vi.hoisted(() =>
  vi.fn<
    (
      context: VaultPasskeyContext,
      credentialId?: string,
    ) => Promise<VaultPasskeyResult>
  >(),
);

vi.mock(
  '#shared/adapters/webauthn/vault-passkey-ceremony/run-vault-passkey-ceremony',
  () => ({ runVaultPasskeyCeremony: mockRun }),
);

describe('vaultPasskeyCeremony', () => {
  it('exposes the ceremony runner through the shared adapter API', async () => {
    const context: VaultPasskeyContext = {
      accountId: 'account-a',
      workspaceId: 'workspace-a',
      vaultId: 'vault-a',
      keyId: 'key-a',
      deviceId: 'device-a',
    };
    const result: VaultPasskeyResult = {
      credentialId: 'credential-a',
      prfKey: await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      ),
      assertion: {
        id: 'credential-a',
        rawId: 'AA',
        type: 'public-key',
        response: {
          clientDataJSON: 'AA',
          authenticatorData: 'AA',
          signature: 'AA',
        },
      },
    };
    mockRun.mockResolvedValue(result);

    await expect(vaultPasskeyCeremony.run(context)).resolves.toBe(result);
    expect(mockRun).toHaveBeenCalledWith(context);
  });
});
