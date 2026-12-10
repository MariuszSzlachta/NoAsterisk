import { beforeEach, describe, expect, it, vi } from 'vitest';

import { encryptedPersistence } from '#shared/adapters/persistence';
import { highSecurity } from '#shared/adapters/vault-protocol/high-security';
import { recoveryCode } from '#shared/adapters/vault-protocol/recovery-code';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { vaultSecurity } from '#shared/api/vault-protocol/vault-security';
import type { JsonObject } from '#shared/types/json-value';

const buildEnvelope = (
  purpose: string,
  ciphertext: string,
): Awaited<ReturnType<typeof vaultProtocol.wrapVmk>> => ({
  header: {
    accountId: 'account-1',
    workspaceId: 'workspace-1',
    vaultId: 'vault-1',
    keyId: 'key-1',
    deviceId: 'device-1',
    credentialId: 'credential-1',
    formatVersion: 1,
    cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    purpose,
    nonce: 'synthetic-nonce',
  },
  ciphertext,
});

const buildSerializedEnvelope = (
  purpose: string,
  ciphertext: string,
): JsonObject => ({
  header: {
    accountId: 'account-1',
    workspaceId: 'workspace-1',
    vaultId: 'vault-1',
    keyId: 'key-1',
    deviceId: 'device-1',
    credentialId: 'credential-1',
    formatVersion: 1,
    cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    purpose,
    nonce: 'synthetic-nonce',
  },
  ciphertext,
});

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    removeVaultLocalShare:
      vi.fn<
        typeof import('#shared/adapters/persistence').encryptedPersistence.removeVaultLocalShare
      >(),
    storeVaultLocalShare:
      vi.fn<
        typeof import('#shared/adapters/persistence').encryptedPersistence.storeVaultLocalShare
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
    generateLocalShare:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/vault-protocol').vaultProtocol.generateLocalShare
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
vi.mock('#shared/adapters/vault-protocol/recovery-code', () => ({
  recoveryCode: {
    restore:
      vi.fn<
        typeof import('#shared/adapters/vault-protocol/recovery-code').recoveryCode.restore
      >(),
  },
}));
vi.mock('#shared/api/vault-protocol/vault-security', () => ({
  vaultSecurity: {
    enableHighSecurity:
      vi.fn<
        typeof import('#shared/api/vault-protocol/vault-security').vaultSecurity.enableHighSecurity
      >(),
    disableHighSecurity:
      vi.fn<
        typeof import('#shared/api/vault-protocol/vault-security').vaultSecurity.disableHighSecurity
      >(),
  },
}));

describe('highSecurity', () => {
  beforeEach(() => vi.clearAllMocks());

  it('commits the PRF envelope before deleting LocalShare', async () => {
    const vmk = new Uint8Array(32).fill(4);
    const serverShare = new Uint8Array(32).fill(8);
    const context = {
      accountId: 'account-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      credentialId: 'credential-1',
    };
    vi.mocked(vaultProtocol.deriveDeviceKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.unwrapVmk).mockResolvedValue(vmk);
    vi.mocked(recoveryCode.restore).mockResolvedValue(vmk.slice());
    vi.mocked(vaultProtocol.derivePrfKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.wrapVmk).mockResolvedValue({
      ...buildEnvelope('passkey-wrap', 'opaque'),
    });

    await highSecurity.enable({
      context,
      localShare: await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      ),
      serverShare,
      deviceEnvelope: buildSerializedEnvelope('device-wrap', 'device'),
      prfKey: await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      ),
      recoveryCode: 'recovery-code',
    });

    expect(vaultSecurity.enableHighSecurity).toHaveBeenCalledWith({
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      passkeyEnvelope: JSON.stringify({
        header: { purpose: 'passkey-wrap' },
        ciphertext: 'opaque',
      }),
    });
    expect(encryptedPersistence.removeVaultLocalShare).toHaveBeenCalledWith(
      context,
    );
    expect(serverShare.every((value) => value === 0)).toBe(true);
    expect(vmk.every((value) => value === 0)).toBe(true);
  });

  it('does not delete LocalShare when the server transition fails', async () => {
    const serverShare = new Uint8Array(32).fill(8);
    vi.mocked(vaultProtocol.deriveDeviceKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.unwrapVmk).mockResolvedValue(new Uint8Array(32));
    vi.mocked(recoveryCode.restore).mockResolvedValue(new Uint8Array(32));
    vi.mocked(vaultProtocol.derivePrfKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.wrapVmk).mockResolvedValue({
      ...buildEnvelope('passkey-wrap', 'opaque'),
    });
    vi.mocked(vaultSecurity.enableHighSecurity).mockRejectedValue(
      new Error('step-up-required'),
    );

    await expect(
      highSecurity.enable({
        context: {
          accountId: 'account-1',
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          keyId: 'key-1',
          deviceId: 'device-1',
          credentialId: 'credential-1',
        },
        localShare: await crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt'],
        ),
        serverShare,
        deviceEnvelope: buildSerializedEnvelope('device-wrap', 'device'),
        prfKey: await crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt'],
        ),
        recoveryCode: 'recovery-code',
      }),
    ).rejects.toThrow('step-up-required');
    expect(encryptedPersistence.removeVaultLocalShare).not.toHaveBeenCalled();
    expect(serverShare.every((value) => value === 0)).toBe(true);
  });

  it('does not contact the server when recovery does not match the active VMK', async () => {
    const serverShare = new Uint8Array(32).fill(8);
    vi.mocked(vaultProtocol.deriveDeviceKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.unwrapVmk).mockResolvedValue(new Uint8Array(32));
    vi.mocked(recoveryCode.restore).mockResolvedValue(
      new Uint8Array(32).fill(1),
    );

    await expect(
      highSecurity.enable({
        context: {
          accountId: 'account-1',
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          keyId: 'key-1',
          deviceId: 'device-1',
          credentialId: 'credential-1',
        },
        localShare: await crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt'],
        ),
        serverShare,
        deviceEnvelope: buildSerializedEnvelope('device-wrap', 'device'),
        prfKey: await crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt'],
        ),
        recoveryCode: 'recovery-code',
      }),
    ).rejects.toThrow('Recovery confirmation failed');
    expect(vaultSecurity.enableHighSecurity).not.toHaveBeenCalled();
    expect(encryptedPersistence.removeVaultLocalShare).not.toHaveBeenCalled();
  });

  it('restores LocalShare only after disabling high-security on the server', async () => {
    const vmk = new Uint8Array(32).fill(4);
    const serverShare = new Uint8Array(32).fill(8);
    const localShare = await crypto.subtle.generateKey(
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
    vi.mocked(vaultProtocol.unwrapVmk).mockResolvedValue(vmk);
    vi.mocked(vaultProtocol.derivePrfKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.generateLocalShare).mockResolvedValue(localShare);
    vi.mocked(vaultProtocol.deriveDeviceKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.wrapVmk).mockResolvedValue({
      ...buildEnvelope('device-wrap', 'device-envelope'),
    });
    vi.mocked(recoveryCode.restore).mockResolvedValue(vmk.slice());

    await highSecurity.disable({
      context,
      serverShare,
      passkeyEnvelope: buildSerializedEnvelope('passkey-wrap', 'passkey'),
      prfKey: await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      ),
      recoveryCode: 'recovery-code',
    });

    expect(vaultSecurity.disableHighSecurity).toHaveBeenCalledWith({
      vaultId: context.vaultId,
      keyId: context.keyId,
      deviceId: context.deviceId,
      deviceEnvelope: JSON.stringify({
        header: { purpose: 'device-wrap' },
        ciphertext: 'device-envelope',
      }),
    });
    const storedLocalShare = vi.mocked(
      encryptedPersistence.storeVaultLocalShare,
    ).mock.calls[0]?.[0];

    if (storedLocalShare === undefined) {
      throw new Error('Expected the local share to be persisted');
    }

    expect(storedLocalShare).not.toHaveProperty('credentialId');
    expect(encryptedPersistence.storeVaultLocalShare).toHaveBeenCalledWith(
      storedLocalShare,
      localShare,
    );
  });

  it('does not publish LocalShare after a post-commit session change', async () => {
    const vmk = new Uint8Array(32).fill(4);
    const serverShare = new Uint8Array(32).fill(8);
    const assertCurrent = vi
      .fn<() => void>(() => undefined)
      .mockImplementationOnce(() => undefined)
      .mockImplementationOnce(() => {
        throw new Error('Vault operation session changed');
      });
    vi.mocked(vaultProtocol.unwrapVmk).mockResolvedValue(vmk);
    vi.mocked(vaultProtocol.derivePrfKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.generateLocalShare).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.deriveDeviceKey).mockResolvedValue(
      await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ]),
    );
    vi.mocked(vaultProtocol.wrapVmk).mockResolvedValue({
      ...buildEnvelope('device-wrap', 'device-envelope'),
    });
    vi.mocked(recoveryCode.restore).mockResolvedValue(vmk.slice());

    await expect(
      highSecurity.disable({
        context: {
          accountId: 'account-1',
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          keyId: 'key-1',
          deviceId: 'device-1',
          credentialId: 'credential-1',
        },
        serverShare,
        passkeyEnvelope: buildSerializedEnvelope('passkey-wrap', 'passkey'),
        prfKey: await crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt'],
        ),
        recoveryCode: 'recovery-code',
        assertCurrent,
      }),
    ).rejects.toThrow('Vault operation session changed');
    expect(vaultSecurity.disableHighSecurity).toHaveBeenCalled();
    expect(encryptedPersistence.storeVaultLocalShare).not.toHaveBeenCalled();
    expect(vmk.every((value) => value === 0)).toBe(true);
    expect(serverShare.every((value) => value === 0)).toBe(true);
  });
});
