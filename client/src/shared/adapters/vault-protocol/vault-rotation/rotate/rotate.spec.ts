import { beforeEach, describe, expect, it, vi } from 'vitest';

import { encryptedPersistence } from '#shared/adapters/persistence';
import { rotate } from '#shared/adapters/vault-protocol/vault-rotation/rotate';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';

const { persistence, bootstrap } = vi.hoisted(() => ({
  persistence: {
    requireVaultSyncMaterial:
      vi.fn<typeof encryptedPersistence.requireVaultSyncMaterial>(),
    getGeneration: vi.fn<typeof encryptedPersistence.getGeneration>(() => 1),
    getPendingVaultRotation:
      vi.fn<typeof encryptedPersistence.getPendingVaultRotation>(),
    readVaultLocalShare:
      vi.fn<typeof encryptedPersistence.readVaultLocalShare>(),
  },
  bootstrap: {
    get: vi.fn<typeof vaultBootstrap.get>(),
  },
}));

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: persistence,
}));
vi.mock('#shared/api/vault-protocol/vault-bootstrap', () => ({
  vaultBootstrap: bootstrap,
}));

describe('rotate', () => {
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
    vi.mocked(encryptedPersistence.readVaultLocalShare).mockResolvedValue(
      undefined,
    );
    vi.mocked(vaultBootstrap.get).mockResolvedValue({
      status: 'available',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      deviceEnvelope: 'opaque',
      securityProfile: 'standard',
    });
  });

  it('requires the device local share before restoring or rotating keys', async () => {
    await expect(
      rotate({
        recoveryCode: 'recovery-code',
        confirmRecoveryCode: () => Promise.resolve(true),
      }),
    ).rejects.toThrow('Vault rotation requires LocalShare');

    expect(encryptedPersistence.getPendingVaultRotation).toHaveBeenCalled();
    expect(encryptedPersistence.readVaultLocalShare).toHaveBeenCalled();
  });
});
