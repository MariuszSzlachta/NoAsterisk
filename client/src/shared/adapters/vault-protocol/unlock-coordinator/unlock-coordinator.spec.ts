import { beforeEach, describe, expect, it, vi } from 'vitest';

import { unlockCoordinator } from '#shared/adapters/vault-protocol/unlock-coordinator';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';

vi.mock('#shared/adapters/vault-protocol/vault-protocol', () => ({
  vaultProtocol: {
    deriveDeviceKey:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.deriveDeviceKey
      >(),
    derivePrfKey:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.derivePrfKey
      >(),
    unwrapVmk:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.unwrapVmk
      >(),
    deriveKeys:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.deriveKeys
      >(),
  },
}));

describe('unlockCoordinator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('derives split keys and zeroizes the owned VMK and server share', async () => {
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    const vmk = new Uint8Array([1, 2, 3]);
    const serverShare = new Uint8Array([4, 5, 6]);
    const context = {
      accountId: 'account-a',
      workspaceId: 'workspace-a',
      vaultId: 'vault-a',
      keyId: 'key-a',
      deviceId: 'device-a',
    };
    vi.mocked(vaultProtocol.deriveDeviceKey).mockResolvedValue(key);
    vi.mocked(vaultProtocol.unwrapVmk).mockResolvedValue(vmk);
    vi.mocked(vaultProtocol.deriveKeys).mockResolvedValue({
      local: key,
      sync: key,
      check: key,
    });

    const result = await unlockCoordinator.unlock({
      mode: 'standard',
      localShare: key,
      serverShare,
      envelope: {},
      context,
    });

    expect(result.method).toBe('split');
    expect(result.vmk).toEqual([1, 2, 3]);
    expect(vmk).toEqual([0, 0, 0]);
    expect(serverShare).toEqual([0, 0, 0]);
  });
});
