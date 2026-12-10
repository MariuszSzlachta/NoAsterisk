import { beforeEach, describe, expect, it, vi } from 'vitest';

import { encryptedPersistence } from '#shared/adapters/persistence';
import { enableHighSecurity } from '#shared/adapters/vault-protocol/high-security/enable-high-security';
import { recoveryCode } from '#shared/adapters/vault-protocol/recovery-code';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { vaultSecurity } from '#shared/api/vault-protocol/vault-security';
import type { JsonObject } from '#shared/types/json-value';

const buildEnvelope = (): Awaited<
  ReturnType<typeof vaultProtocol.wrapVmk>
> => ({
  header: {
    accountId: 'account-1',
    workspaceId: 'workspace-1',
    vaultId: 'vault-1',
    keyId: 'key-1',
    deviceId: 'device-1',
    credentialId: 'credential-1',
    formatVersion: 1,
    cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    purpose: 'passkey-wrap',
    nonce: 'synthetic-nonce',
  },
  ciphertext: 'opaque',
});

const buildDeviceEnvelope = (): JsonObject => ({
  header: {
    accountId: 'account-1',
    workspaceId: 'workspace-1',
    vaultId: 'vault-1',
    keyId: 'key-1',
    deviceId: 'device-1',
    credentialId: 'credential-1',
    formatVersion: 1,
    cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    purpose: 'device-wrap',
    nonce: 'synthetic-nonce',
  },
  ciphertext: 'device-envelope',
});

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    removeVaultLocalShare:
      vi.fn<
        typeof import('#shared/adapters/persistence').encryptedPersistence.removeVaultLocalShare
      >(),
  },
}));
vi.mock('#shared/adapters/vault-protocol/recovery-code', () => ({
  recoveryCode: {
    restore:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/recovery-code').recoveryCode.restore
      >(),
  },
}));
vi.mock('#shared/adapters/vault-protocol/vault-protocol', () => ({
  vaultProtocol: {
    unwrapVmk:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.unwrapVmk
      >(),
    derivePrfKey:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.derivePrfKey
      >(),
    deriveDeviceKey:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.deriveDeviceKey
      >(),
    wrapVmk:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.wrapVmk
      >(),
  },
}));
vi.mock('#shared/api/vault-protocol/vault-security', () => ({
  vaultSecurity: {
    enableHighSecurity:
      vi.fn<
        typeof import('#shared/api/vault-protocol/vault-security').vaultSecurity.enableHighSecurity
      >(),
  },
}));

describe('enableHighSecurity', () => {
  beforeEach(() => vi.clearAllMocks());

  it('commits the passkey envelope before removing the local share and clears key material', async () => {
    const vmk = new Uint8Array(32).fill(4);
    const serverShare = new Uint8Array(32).fill(8);
    const localShare = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    const prfKey = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    const derivedKey = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    const context = {
      accountId: 'account-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      credentialId: 'credential-1',
    };
    vi.mocked(vaultProtocol.deriveDeviceKey).mockResolvedValue(derivedKey);
    vi.mocked(vaultProtocol.unwrapVmk).mockResolvedValue(vmk);
    vi.mocked(recoveryCode.restore).mockResolvedValue(vmk.slice());
    vi.mocked(vaultProtocol.derivePrfKey).mockResolvedValue(derivedKey);
    vi.mocked(vaultProtocol.wrapVmk).mockResolvedValue(buildEnvelope());

    await enableHighSecurity({
      context,
      localShare,
      serverShare,
      deviceEnvelope: buildDeviceEnvelope(),
      prfKey,
      recoveryCode: 'synthetic-recovery-code',
    });

    expect(vaultSecurity.enableHighSecurity).toHaveBeenCalledWith({
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      passkeyEnvelope: JSON.stringify(buildEnvelope()),
    });
    expect(encryptedPersistence.removeVaultLocalShare).toHaveBeenCalledWith(
      context,
    );
    expect(vmk.every((byte) => byte === 0)).toBe(true);
    expect(serverShare.every((byte) => byte === 0)).toBe(true);
  });
});
