import { afterEach, describe, expect, it, vi } from 'vitest';

import { encryptedPersistence } from '#shared/adapters/persistence';
import { rotateWithRecoveryAuthority } from '#shared/adapters/vault-protocol/dual-root-vault-rotation';
import { buildRotationFixture } from '#shared/adapters/vault-protocol/dual-root-vault-rotation/testing/buildRotationFixture';
import { deriveRecoveryPublicKey } from '#shared/adapters/vault-protocol/recovery-authority';
import { decodeRecoveryBackup } from '#shared/adapters/vault-protocol/recovery-backup/decode';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { VaultRotationCancelledError } from '#shared/adapters/vault-protocol/vault-rotation-cancelled-error';
import { vaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony';
import {
  finalizeDualRootRotation,
  prepareDualRootRotation,
} from '#shared/api/vault-protocol/dual-root-rotation';
import { issueServerShare } from '#shared/api/vault-protocol/issue-server-share';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';
import { bytesToHex } from '#shared/lib/bytes-to-hex';

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    requireVaultSyncMaterial:
      vi.fn<typeof encryptedPersistence.requireVaultSyncMaterial>(),
    getGeneration: vi.fn<typeof encryptedPersistence.getGeneration>(),
    isUnlocked: vi.fn<typeof encryptedPersistence.isUnlocked>(),
    getPendingVaultRotation:
      vi.fn<typeof encryptedPersistence.getPendingVaultRotation>(),
    verifyVaultVmk: vi.fn<typeof encryptedPersistence.verifyVaultVmk>(),
    readVaultLocalShare:
      vi.fn<typeof encryptedPersistence.readVaultLocalShare>(),
    rotateVaultKeys: vi.fn<typeof encryptedPersistence.rotateVaultKeys>(),
    clearPendingVaultRotation:
      vi.fn<typeof encryptedPersistence.clearPendingVaultRotation>(),
    renewPendingVaultRotation:
      vi.fn<typeof encryptedPersistence.renewPendingVaultRotation>(),
  },
}));
vi.mock('#shared/api/vault-protocol/dual-root-rotation', () => ({
  prepareDualRootRotation: vi.fn<typeof prepareDualRootRotation>(),
  finalizeDualRootRotation: vi.fn<typeof finalizeDualRootRotation>(),
}));
vi.mock('#shared/api/vault-protocol/issue-server-share', () => ({
  issueServerShare: vi.fn<typeof issueServerShare>(),
}));
vi.mock('#shared/api/vault-protocol/vault-bootstrap', () => ({
  vaultBootstrap: { get: vi.fn<typeof vaultBootstrap.get>() },
}));
vi.mock('#shared/adapters/webauthn/vault-passkey-ceremony', () => ({
  vaultPasskeyCeremony: { run: vi.fn<typeof vaultPasskeyCeremony.run>() },
}));
afterEach(() => vi.resetAllMocks());
describe('rotateWithRecoveryAuthority with native cryptography', () => {
  it('should retain a recoverable next backup and journal before publishing the rotation', async () => {
    const fixture = await buildRotationFixture();
    vi.mocked(encryptedPersistence.requireVaultSyncMaterial).mockReturnValue(
      fixture.material,
    );
    vi.mocked(encryptedPersistence.getGeneration).mockReturnValue(7);
    vi.mocked(encryptedPersistence.isUnlocked).mockReturnValue(true);
    vi.mocked(vaultBootstrap.get).mockResolvedValue(fixture.bootstrap);
    vi.mocked(encryptedPersistence.readVaultLocalShare).mockResolvedValue(
      fixture.localShare,
    );
    vi.mocked(issueServerShare).mockResolvedValue(new Uint8Array(32).fill(5));
    vi.mocked(prepareDualRootRotation).mockImplementation((input) =>
      Promise.resolve({
        ...fixture.transcript,
        ...input,
        challenge: 'B'.repeat(43),
        expiresAt: new Date(Date.now() + 30_000).toISOString(),
      }),
    );
    vi.mocked(encryptedPersistence.rotateVaultKeys).mockImplementation(
      (keys, context) => {
        vi.mocked(
          encryptedPersistence.requireVaultSyncMaterial,
        ).mockReturnValue({ ...fixture.material, syncKey: keys.sync, context });
        return Promise.resolve();
      },
    );
    const confirmation = vi.fn<
      Parameters<typeof rotateWithRecoveryAuthority>[0]['confirmRecoveryBackup']
    >(() => Promise.resolve(true));
    const result = await rotateWithRecoveryAuthority({
      recoveryBackup: fixture.backup,
      confirmRecoveryBackup: confirmation,
    });
    expect(result.status).toBe('rotated');
    if (result.status !== 'rotated') {
      throw new Error('Expected new rotation');
    }

    const restored = await decodeRecoveryBackup(result.recoveryBackup);
    try {
      expect(bytesToHex(deriveRecoveryPublicKey(restored.recoverySeed))).toBe(
        vi.mocked(prepareDualRootRotation).mock.calls[0]?.[0]
          .nextRecoveryPublicKey,
      );
      expect(result.recoveryBackup).not.toBe(fixture.backup);
    } finally {
      restored.vmk.fill(0);
      restored.recoverySeed.fill(0);
    }
    expect(confirmation).toHaveBeenCalledWith(result.recoveryBackup);
    expect(encryptedPersistence.rotateVaultKeys).toHaveBeenCalledBefore(
      vi.mocked(finalizeDualRootRotation),
    );
    expect(encryptedPersistence.clearPendingVaultRotation).toHaveBeenCalledWith(
      'B'.repeat(43),
    );
    const preparationInput = vi.mocked(prepareDualRootRotation).mock
      .calls[0]?.[0];
    expect(preparationInput).not.toHaveProperty('recoveryBackup');
  });
  it('should leave the active roots unchanged when the next backup is cancelled', async () => {
    const fixture = await buildRotationFixture();
    vi.mocked(encryptedPersistence.requireVaultSyncMaterial).mockReturnValue(
      fixture.material,
    );
    vi.mocked(encryptedPersistence.getGeneration).mockReturnValue(7);
    vi.mocked(encryptedPersistence.isUnlocked).mockReturnValue(true);
    vi.mocked(vaultBootstrap.get).mockResolvedValue(fixture.bootstrap);
    await expect(
      rotateWithRecoveryAuthority({
        recoveryBackup: fixture.backup,
        confirmRecoveryBackup: vi.fn<
          Parameters<
            typeof rotateWithRecoveryAuthority
          >[0]['confirmRecoveryBackup']
        >(() => Promise.resolve(false)),
      }),
    ).rejects.toThrow(VaultRotationCancelledError);
    expect(encryptedPersistence.rotateVaultKeys).not.toHaveBeenCalled();
    expect(prepareDualRootRotation).not.toHaveBeenCalled();
    expect(finalizeDualRootRotation).not.toHaveBeenCalled();
  });
  it('should rewrap an existing optional passkey envelope under the next VMK', async () => {
    const fixture = await buildRotationFixture();
    vi.mocked(encryptedPersistence.requireVaultSyncMaterial).mockReturnValue(
      fixture.material,
    );
    vi.mocked(encryptedPersistence.getGeneration).mockReturnValue(7);
    vi.mocked(encryptedPersistence.isUnlocked).mockReturnValue(true);
    vi.mocked(vaultBootstrap.get).mockResolvedValue({
      ...fixture.bootstrap,
      passkeyEnvelope: 'existing-passkey-envelope',
    });
    vi.mocked(encryptedPersistence.readVaultLocalShare).mockResolvedValue(
      fixture.localShare,
    );
    vi.mocked(issueServerShare).mockResolvedValue(new Uint8Array(32).fill(5));
    vi.mocked(vaultPasskeyCeremony.run).mockResolvedValue({
      credentialId: 'credential-id',
      prfKey: await vaultProtocol.importPrfOutput(new Uint8Array(32).fill(6)),
      assertion: {
        id: 'credential-id',
        rawId: 'raw-id',
        type: 'public-key',
        response: {
          clientDataJSON: 'client',
          authenticatorData: 'auth',
          signature: 'signature',
        },
      },
    });
    vi.mocked(prepareDualRootRotation).mockImplementation((input) =>
      Promise.resolve({
        ...fixture.transcript,
        ...input,
        challenge: 'B'.repeat(43),
        expiresAt: new Date(Date.now() + 30_000).toISOString(),
      }),
    );
    vi.mocked(encryptedPersistence.rotateVaultKeys).mockImplementation(
      (keys, context) => {
        vi.mocked(
          encryptedPersistence.requireVaultSyncMaterial,
        ).mockReturnValue({ ...fixture.material, syncKey: keys.sync, context });
        return Promise.resolve();
      },
    );

    await rotateWithRecoveryAuthority({
      recoveryBackup: fixture.backup,
      confirmRecoveryBackup: vi.fn<
        Parameters<
          typeof rotateWithRecoveryAuthority
        >[0]['confirmRecoveryBackup']
      >(() => Promise.resolve(true)),
    });

    expect(vaultPasskeyCeremony.run).toHaveBeenCalledWith(
      fixture.material.context,
    );
    const preparationInput = vi.mocked(prepareDualRootRotation).mock
      .calls[0]?.[0];
    expect(typeof preparationInput?.passkeyEnvelope).toBe('string');
  });
  it('should fail closed when the existing optional passkey cannot be rewrapped', async () => {
    const fixture = await buildRotationFixture();
    vi.mocked(encryptedPersistence.requireVaultSyncMaterial).mockReturnValue(
      fixture.material,
    );
    vi.mocked(encryptedPersistence.getGeneration).mockReturnValue(7);
    vi.mocked(encryptedPersistence.isUnlocked).mockReturnValue(true);
    vi.mocked(vaultBootstrap.get).mockResolvedValue({
      ...fixture.bootstrap,
      passkeyEnvelope: 'existing-passkey-envelope',
    });
    vi.mocked(encryptedPersistence.readVaultLocalShare).mockResolvedValue(
      fixture.localShare,
    );
    vi.mocked(issueServerShare).mockResolvedValue(new Uint8Array(32).fill(5));
    vi.mocked(vaultPasskeyCeremony.run).mockRejectedValue(
      new Error('Passkey ceremony cancelled'),
    );

    await expect(
      rotateWithRecoveryAuthority({
        recoveryBackup: fixture.backup,
        confirmRecoveryBackup: vi.fn<
          Parameters<
            typeof rotateWithRecoveryAuthority
          >[0]['confirmRecoveryBackup']
        >(() => Promise.resolve(true)),
      }),
    ).rejects.toThrow('Passkey ceremony cancelled');
    expect(encryptedPersistence.rotateVaultKeys).not.toHaveBeenCalled();
    expect(prepareDualRootRotation).not.toHaveBeenCalled();
    expect(finalizeDualRootRotation).not.toHaveBeenCalled();
  });
});
