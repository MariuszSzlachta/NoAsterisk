import { beforeEach, describe, expect, it, vi } from 'vitest';

import { encryptedPersistence } from '#shared/adapters/persistence';
import { resumePending } from '#shared/adapters/vault-protocol/vault-rotation/resume-pending';
import { rotateVault } from '#shared/api/vault-protocol/rotate-vault';

const { persistence } = vi.hoisted(() => ({
  persistence: {
    requireVaultSyncMaterial:
      vi.fn<typeof encryptedPersistence.requireVaultSyncMaterial>(),
    getGeneration: vi.fn<typeof encryptedPersistence.getGeneration>(() => 1),
    getPendingVaultRotation:
      vi.fn<typeof encryptedPersistence.getPendingVaultRotation>(),
  },
}));

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: persistence,
}));

describe('resumePending', () => {
  beforeEach(async () => {
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    vi.clearAllMocks();
    vi.mocked(encryptedPersistence.requireVaultSyncMaterial).mockReturnValue({
      syncKey: key,
      signingKey: key,
      verifyKey: key,
      context: {
        accountId: 'account-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
      },
    });
    vi.mocked(encryptedPersistence.getPendingVaultRotation).mockResolvedValue(
      undefined,
    );
  });

  it('returns false without an API call when there is no pending rotation', async () => {
    await expect(resumePending()).resolves.toBe(false);

    expect(encryptedPersistence.getPendingVaultRotation).toHaveBeenCalled();
    expect(rotateVault.rotate).not.toHaveBeenCalled();
  });
});
