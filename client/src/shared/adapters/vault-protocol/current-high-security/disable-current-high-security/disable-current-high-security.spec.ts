import { beforeEach, describe, expect, it, vi } from 'vitest';

import { encryptedPersistence } from '#shared/adapters/persistence';
import { disableCurrentHighSecurity } from '#shared/adapters/vault-protocol/current-high-security/disable-current-high-security';
import { highSecurity } from '#shared/adapters/vault-protocol/high-security';
import { vaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony';
import { issueServerShare } from '#shared/api/vault-protocol/issue-server-share';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    requireVaultSyncMaterial:
      vi.fn<
        typeof import('#shared/adapters/persistence').encryptedPersistence.requireVaultSyncMaterial
      >(),
    getGeneration: vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.getGeneration
    >(() => 1),
    isUnlocked: vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.isUnlocked
    >(() => true),
  },
}));
vi.mock('#shared/adapters/vault-protocol/high-security', () => ({
  highSecurity: {
    enable:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/high-security').highSecurity.enable
      >(),
    disable:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/high-security').highSecurity.disable
      >(),
  },
}));
vi.mock('#shared/adapters/webauthn/vault-passkey-ceremony', () => ({
  vaultPasskeyCeremony: {
    run: vi.fn<
      typeof import('#shared/adapters/webauthn/vault-passkey-ceremony').vaultPasskeyCeremony.run
    >(),
  },
}));
vi.mock('#shared/api/vault-protocol/issue-server-share', () => ({
  issueServerShare:
    vi.fn<
      typeof import('#shared/api/vault-protocol/issue-server-share').issueServerShare
    >(),
}));
vi.mock('#shared/api/vault-protocol/vault-bootstrap', () => ({
  vaultBootstrap: {
    get: vi.fn<
      typeof import('#shared/api/vault-protocol/vault-bootstrap').vaultBootstrap.get
    >(),
  },
}));

describe('disableCurrentHighSecurity', () => {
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
    vi.mocked(vaultBootstrap.get).mockResolvedValue({
      status: 'available',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      passkeyEnvelope:
        '{"header":{"credentialId":"credential-1"},"ciphertext":"passkey"}',
      securityProfile: 'high-security',
    });
    vi.mocked(issueServerShare).mockResolvedValue(new Uint8Array([5, 8]));
    vi.mocked(vaultPasskeyCeremony.run).mockResolvedValue({
      credentialId: 'credential-1',
      prfKey: key,
      assertion: {
        id: 'credential-1',
        rawId: 'raw-id',
        type: 'public-key',
        response: {
          clientDataJSON: 'client',
          authenticatorData: 'auth',
          signature: 'signature',
        },
      },
    });
  });

  it('selects the credential from the passkey envelope and clears the server share', async () => {
    const serverShare = new Uint8Array([5, 8]);
    vi.mocked(issueServerShare).mockResolvedValue(serverShare);
    await disableCurrentHighSecurity('synthetic-recovery-code');

    expect(vaultPasskeyCeremony.run).toHaveBeenCalledWith(
      expect.objectContaining({ keyId: 'key-1' }),
      'credential-1',
    );
    expect(highSecurity.disable).toHaveBeenCalledWith(
      expect.objectContaining({
        passkeyEnvelope: {
          header: { credentialId: 'credential-1' },
          ciphertext: 'passkey',
        },
        recoveryCode: 'synthetic-recovery-code',
      }),
    );
    expect(serverShare.every((byte) => byte === 0)).toBe(true);
  });
});
