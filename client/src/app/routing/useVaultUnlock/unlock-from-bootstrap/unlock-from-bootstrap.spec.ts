import { beforeEach, describe, expect, it, vi } from 'vitest';

import { unlockFromBootstrap } from '#app/routing/useVaultUnlock/unlock-from-bootstrap/unlock-from-bootstrap';
import type { AvailableVaultBootstrapMetadata } from '#shared/api/vault-protocol/get-vault-bootstrap/types';

const mocks = vi.hoisted(() => ({
  isHighSecurityBootstrap:
    vi.fn<
      typeof import('#app/routing/useVaultUnlock/vault-unlock-policy').vaultUnlockPolicy.isHighSecurityBootstrap
    >(),
  readVaultLocalShare:
    vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.readVaultLocalShare
    >(),
  unlockWithVaultKeys:
    vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.unlockWithVaultKeys
    >(),
  resolvePasskeyMaterial:
    vi.fn<
      typeof import('#app/routing/useVaultUnlock/resolve-passkey-material').resolvePasskeyMaterial
    >(),
  unlock:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/unlock-coordinator').unlockCoordinator.unlock
    >(),
  resumePending:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/vault-rotation').vaultRotation.resumePending
    >(),
  issueServerShare:
    vi.fn<
      typeof import('#shared/api/vault-protocol/issue-server-share').issueServerShare
    >(),
}));

vi.mock('#app/routing/useVaultUnlock/hydrate-unlocked-vault', () => ({
  hydrateUnlockedVault:
    vi.fn<
      typeof import('#app/routing/useVaultUnlock/hydrate-unlocked-vault').hydrateUnlockedVault
    >(),
}));

vi.mock('#app/routing/useVaultUnlock/resolve-passkey-material', () => ({
  resolvePasskeyMaterial: mocks.resolvePasskeyMaterial,
}));

vi.mock('#app/routing/useVaultUnlock/vault-unlock-policy', () => ({
  vaultUnlockPolicy: {
    isHighSecurityBootstrap: mocks.isHighSecurityBootstrap,
  },
}));

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    readVaultLocalShare: mocks.readVaultLocalShare,
    unlockWithVaultKeys: mocks.unlockWithVaultKeys,
  },
}));

vi.mock('#shared/adapters/vault-protocol/unlock-coordinator', () => ({
  unlockCoordinator: { unlock: mocks.unlock },
}));

vi.mock('#shared/adapters/vault-protocol/vault-rotation', () => ({
  vaultRotation: { resumePending: mocks.resumePending },
}));

vi.mock('#shared/api/vault-protocol/issue-server-share', () => ({
  issueServerShare: mocks.issueServerShare,
}));

const BOOTSTRAP: AvailableVaultBootstrapMetadata = {
  status: 'available',
  protocolVersion: 2,
  cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
  vaultId: 'vault-1',
  keyId: 'key-1',
  deviceId: 'device-1',
  securityProfile: 'standard',
  deviceEnvelope: JSON.stringify({ header: {}, ciphertext: 'encrypted' }),
};

describe('unlockFromBootstrap', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('zeroizes the server share and temporary VMK after unlocking', async () => {
    const localShare = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const local = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const sync = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const check = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const serverShare = new Uint8Array([1, 2, 3]);
    const vmk = new Uint8Array([4, 5, 6]);
    const assertCurrent = vi.fn<() => void>();
    mocks.isHighSecurityBootstrap.mockReturnValue(false);
    mocks.readVaultLocalShare.mockResolvedValue(localShare);
    mocks.issueServerShare.mockResolvedValue(serverShare);
    mocks.resolvePasskeyMaterial.mockResolvedValue({
      prfKey: undefined,
      credentialId: undefined,
    });
    mocks.unlock.mockResolvedValue({
      local,
      sync,
      check,
      method: 'split',
      vmk,
    });
    mocks.unlockWithVaultKeys.mockResolvedValue(undefined);
    mocks.resumePending.mockResolvedValue(false);

    await unlockFromBootstrap(
      'account-1',
      'workspace-1',
      BOOTSTRAP,
      assertCurrent,
    );

    expect(serverShare).toEqual(new Uint8Array([0, 0, 0]));
    expect(vmk).toEqual(new Uint8Array([0, 0, 0]));
    expect(assertCurrent).toHaveBeenCalledTimes(5);
  });
});
