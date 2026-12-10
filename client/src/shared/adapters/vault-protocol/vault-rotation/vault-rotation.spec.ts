import { beforeEach, describe, expect, it, vi } from 'vitest';

import { encryptedPersistence } from '#shared/adapters/persistence';
import type { VaultV2RotationJournal } from '#shared/adapters/persistence/dexie/vault-v2-database/types';
import { recoveryCode } from '#shared/adapters/vault-protocol/recovery-code';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { vaultRotation } from '#shared/adapters/vault-protocol/vault-rotation';
import { passkeyPrf } from '#shared/adapters/webauthn/passkey-prf';
import { issueServerShare } from '#shared/api/vault-protocol/issue-server-share';
import { rotateVault } from '#shared/api/vault-protocol/rotate-vault';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';
import { webauthnChallenge } from '#shared/api/vault-protocol/webauthn-challenge';
import { webauthnCredentials } from '#shared/api/vault-protocol/webauthn-credentials';

const buildVmkEnvelope = (
  context: {
    readonly accountId: string;
    readonly workspaceId: string;
    readonly vaultId: string;
  },
  keyId: string,
): VaultV2RotationJournal['currentVmkEnvelope'] => ({
  header: {
    ...context,
    keyId,
    collection: 'metadata',
    recordId: 'vault',
    formatVersion: 2,
    cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    nonce: 'synthetic-nonce',
  },
  ciphertext: 'opaque',
});

const { persistence, protocol } = vi.hoisted(() => ({
  persistence: {
    requireVaultSyncMaterial:
      vi.fn<typeof encryptedPersistence.requireVaultSyncMaterial>(),
    getGeneration: vi.fn<typeof encryptedPersistence.getGeneration>(() => 1),
    isUnlocked: vi.fn<typeof encryptedPersistence.isUnlocked>(() => true),
    readVaultLocalShare:
      vi.fn<typeof encryptedPersistence.readVaultLocalShare>(),
    verifyVaultVmk: vi.fn<typeof encryptedPersistence.verifyVaultVmk>(),
    rotateVaultKeys: vi.fn<typeof encryptedPersistence.rotateVaultKeys>(),
    getPendingVaultRotation:
      vi.fn<typeof encryptedPersistence.getPendingVaultRotation>(),
    clearPendingVaultRotation:
      vi.fn<typeof encryptedPersistence.clearPendingVaultRotation>(),
    confirmPendingVaultRotationBackup:
      vi.fn<typeof encryptedPersistence.confirmPendingVaultRotationBackup>(),
    getVaultTransferMaterial:
      vi.fn<typeof encryptedPersistence.getVaultTransferMaterial>(),
  },
  protocol: {
    generateVmk: vi.fn<typeof vaultProtocol.generateVmk>(),
    deriveKeys: vi.fn<typeof vaultProtocol.deriveKeys>(),
    deriveDeviceKey: vi.fn<typeof vaultProtocol.deriveDeviceKey>(),
    derivePrfKey: vi.fn<typeof vaultProtocol.derivePrfKey>(),
    wrapVmk: vi.fn<typeof vaultProtocol.wrapVmk>(),
    canonicalize: vi.fn<typeof vaultProtocol.canonicalize>(() => 'canonical'),
  },
}));

const buildRotationInput = (
  confirmRecoveryCode: Parameters<
    typeof vaultRotation.rotate
  >[0]['confirmRecoveryCode'] = () => Promise.resolve(true),
): Parameters<typeof vaultRotation.rotate>[0] => ({
  recoveryCode: 'recovery',
  confirmRecoveryCode,
});

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: persistence,
}));
vi.mock('#shared/adapters/vault-protocol/vault-protocol', () => ({
  vaultProtocol: protocol,
}));
vi.mock('#shared/adapters/vault-protocol/recovery-code', () => ({
  recoveryCode: {
    restore: vi.fn<typeof recoveryCode.restore>(),
    encode: vi.fn<typeof recoveryCode.encode>(() =>
      Promise.resolve('new-recovery-code'),
    ),
  },
}));
vi.mock('#shared/api/vault-protocol/issue-server-share', () => ({
  issueServerShare: vi.fn<typeof issueServerShare>(),
}));
vi.mock('#shared/api/vault-protocol/rotate-vault', () => ({
  rotateVault: { rotate: vi.fn<typeof rotateVault.rotate>() },
}));
vi.mock('#shared/api/vault-protocol/vault-bootstrap', () => ({
  vaultBootstrap: { get: vi.fn<typeof vaultBootstrap.get>() },
}));
vi.mock('#shared/api/vault-protocol/webauthn-challenge', () => ({
  webauthnChallenge: {
    createAuthenticationChallengeRecord:
      vi.fn<typeof webauthnChallenge.createAuthenticationChallengeRecord>(),
  },
}));
vi.mock('#shared/api/vault-protocol/webauthn-credentials', () => ({
  webauthnCredentials: {
    verifyAuthentication:
      vi.fn<typeof webauthnCredentials.verifyAuthentication>(),
  },
}));
vi.mock('#shared/adapters/webauthn/passkey-prf', () => ({
  passkeyPrf: { run: vi.fn<typeof passkeyPrf.run>() },
}));

describe('vaultRotation', () => {
  it('should reject legacy rotation before backup prompts or key writes when independent authority is registered', async () => {
    const bootstrap = await vaultBootstrap.get();
    if (bootstrap.status !== 'available') {
      throw new Error('Missing bootstrap');
    }

    vi.mocked(vaultBootstrap.get).mockResolvedValue({
      ...bootstrap,
      recoveryPublicKey: 'a'.repeat(64),
    });
    const confirm = vi.fn<() => Promise<boolean>>(() => Promise.resolve(true));
    await expect(
      vaultRotation.rotate(buildRotationInput(confirm)),
    ).rejects.toThrow('Vault rotation requires an enrolled device');
    await expect(
      vaultRotation.rotateWithPasskey('recovery', confirm),
    ).rejects.toThrow('Vault rotation requires an enrolled device');
    expect(confirm).not.toHaveBeenCalled();
    expect(encryptedPersistence.rotateVaultKeys).not.toHaveBeenCalled();
    expect(rotateVault.rotate).not.toHaveBeenCalled();
  });
  beforeEach(async () => {
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );

    vi.clearAllMocks();
    vi.mocked(encryptedPersistence.getPendingVaultRotation).mockResolvedValue(
      undefined,
    );
    vi.mocked(encryptedPersistence.rotateVaultKeys).mockImplementation(
      (_keys, context) => {
        const material = encryptedPersistence.requireVaultSyncMaterial();
        vi.mocked(
          encryptedPersistence.requireVaultSyncMaterial,
        ).mockReturnValue({ ...material, context });
        return Promise.resolve();
      },
    );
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
      deviceEnvelope: 'opaque',
      securityProfile: 'standard',
    });
    vi.mocked(encryptedPersistence.readVaultLocalShare).mockResolvedValue(key);
    vi.mocked(recoveryCode.restore).mockResolvedValue(
      new Uint8Array(32).fill(1),
    );
    vi.mocked(issueServerShare).mockResolvedValue(new Uint8Array(32).fill(2));
    vi.mocked(protocol.generateVmk).mockReturnValue(new Uint8Array(32).fill(3));
    vi.mocked(protocol.deriveKeys).mockResolvedValue({
      local: key,
      sync: key,
      check: key,
    });
    vi.mocked(protocol.deriveDeviceKey).mockResolvedValue(key);
    vi.mocked(protocol.derivePrfKey).mockResolvedValue(key);
    vi.mocked(protocol.wrapVmk).mockImplementation(
      (_vmk, _wrappingKey, context, purpose) =>
        Promise.resolve({
          header: {
            ...context,
            formatVersion: 1,
            cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
            purpose,
            credentialId: context.credentialId ?? 'credential-1',
            nonce: 'synthetic-nonce',
          },
          ciphertext: 'opaque-envelope',
        }),
    );
    vi.mocked(rotateVault.rotate).mockImplementation((request) =>
      Promise.resolve({
        status: 'rotated',
        keyId: request.nextKeyId,
        revokedDeviceCount: 1,
      }),
    );
    vi.mocked(
      webauthnChallenge.createAuthenticationChallengeRecord,
    ).mockResolvedValue({
      bytes: new Uint8Array([1]),
      encoded: 'challenge',
    });
    vi.mocked(passkeyPrf.run).mockResolvedValue({
      prfKey: key,
      credentialId: 'credential-1',
      assertion: {
        id: 'credential-1',
        rawId: 'raw-id',
        response: {
          clientDataJSON: 'client',
          authenticatorData: 'auth',
          signature: 'sig',
        },
        type: 'public-key',
      },
    });
    vi.mocked(webauthnCredentials.verifyAuthentication).mockResolvedValue(
      undefined,
    );
  });

  it('verifies recovery locally, re-encrypts locally, then commits opaque server rotation', async () => {
    await vaultRotation.rotate(buildRotationInput());
    expect(encryptedPersistence.verifyVaultVmk).toHaveBeenCalled();
    expect(encryptedPersistence.rotateVaultKeys).toHaveBeenCalledOnce();
    expect(rotateVault.rotate).toHaveBeenCalledOnce();
    const rotationRequest = vi.mocked(rotateVault.rotate).mock.calls[0]?.[0];
    expect(typeof rotationRequest?.envelope).toBe('string');
    expect(rotationRequest?.envelope).toContain('"purpose":"device-wrap"');
    expect(rotationRequest?.envelope).toContain(
      '"ciphertext":"opaque-envelope"',
    );
    expect(protocol.wrapVmk).toHaveBeenCalledWith(
      expect.any(Uint8Array),
      expect.any(Object),
      expect.any(Object),
      'device-wrap',
    );
    expect(encryptedPersistence.clearPendingVaultRotation).toHaveBeenCalled();
  });

  it('leaves the encrypted pending journal when the server commit fails', async () => {
    vi.mocked(rotateVault.rotate).mockRejectedValue(new Error('transport'));
    await expect(vaultRotation.rotate(buildRotationInput())).rejects.toThrow(
      'transport',
    );
    expect(
      encryptedPersistence.clearPendingVaultRotation,
    ).not.toHaveBeenCalled();
  });

  it('preserves the optional PRF envelope during standard rotation', async () => {
    vi.mocked(vaultBootstrap.get).mockResolvedValue({
      status: 'available',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
      deviceEnvelope: 'opaque-device',
      passkeyEnvelope: 'opaque-passkey',
      securityProfile: 'standard',
    });

    await vaultRotation.rotate(buildRotationInput());

    const rotationRequest = vi.mocked(rotateVault.rotate).mock.calls[0]?.[0];
    expect(typeof rotationRequest?.passkeyEnvelope).toBe('string');
  });

  it('resumes a pending idempotent commit after local unlock', async () => {
    const material = encryptedPersistence.requireVaultSyncMaterial();
    vi.mocked(encryptedPersistence.requireVaultSyncMaterial).mockReturnValue({
      ...material,
      context: { ...material.context, keyId: 'key-2' },
    });
    vi.mocked(encryptedPersistence.getPendingVaultRotation).mockResolvedValue({
      currentKeyId: 'key-1',
      nextKeyId: 'key-2',
      idempotencyKey: 'rotation-1',
      envelopePurpose: 'device-wrap',
      envelope: 'opaque',
      currentVmkEnvelope: buildVmkEnvelope(material.context, 'key-1'),
      nextVmkEnvelope: buildVmkEnvelope(material.context, 'key-2'),
      recoveryBackupConfirmed: true,
    });
    vi.mocked(rotateVault.rotate).mockResolvedValue({
      status: 'rotated',
      keyId: 'key-2',
      revokedDeviceCount: 1,
    });
    await expect(vaultRotation.resumePending()).resolves.toBe(true);
    expect(encryptedPersistence.clearPendingVaultRotation).toHaveBeenCalledWith(
      'rotation-1',
    );
  });

  it('uses PRF only and removes LocalShare from high-security rotation input', async () => {
    await vaultRotation.rotateWithPasskey('recovery', () =>
      Promise.resolve(true),
    );
    expect(protocol.derivePrfKey).toHaveBeenCalled();
    expect(encryptedPersistence.rotateVaultKeys).toHaveBeenCalledWith(
      expect.objectContaining({ localShare: null }),
      expect.any(Object),
      expect.objectContaining({ envelopePurpose: 'passkey-wrap' }),
    );
  });

  it('does not change either database when recovery backup is declined', async () => {
    await expect(
      vaultRotation.rotate(buildRotationInput(() => Promise.resolve(false))),
    ).rejects.toThrow('Recovery backup');
    expect(encryptedPersistence.rotateVaultKeys).not.toHaveBeenCalled();
    expect(rotateVault.rotate).not.toHaveBeenCalled();
    expect(issueServerShare).not.toHaveBeenCalled();
  });

  it('does not rotate before the new recovery backup is confirmed', async () => {
    const confirm = vi.fn<(confirmed: boolean) => void>();
    const backup = new Promise<boolean>((resolve) => {
      confirm.mockImplementation(resolve);
    });
    const rotation = vaultRotation.rotate(buildRotationInput(() => backup));
    await vi.waitFor(() => {
      expect(recoveryCode.encode).toHaveBeenCalled();
    });
    expect(encryptedPersistence.rotateVaultKeys).not.toHaveBeenCalled();
    expect(rotateVault.rotate).not.toHaveBeenCalled();
    confirm(true);
    await expect(rotation).resolves.toEqual({
      recoveryCode: 'new-recovery-code',
    });
  });

  it('does not silently commit a legacy journal without recovery confirmation', async () => {
    const material = encryptedPersistence.requireVaultSyncMaterial();
    vi.mocked(encryptedPersistence.requireVaultSyncMaterial).mockReturnValue({
      ...material,
      context: { ...material.context, keyId: 'key-2' },
    });
    vi.mocked(encryptedPersistence.getPendingVaultRotation).mockResolvedValue({
      currentKeyId: 'key-1',
      nextKeyId: 'key-2',
      idempotencyKey: 'rotation-1',
      envelopePurpose: 'device-wrap',
      envelope: 'opaque',
      currentVmkEnvelope: buildVmkEnvelope(material.context, 'key-1'),
      nextVmkEnvelope: buildVmkEnvelope(material.context, 'key-2'),
    });
    await expect(vaultRotation.resumePending()).rejects.toThrow(
      'confirmed recovery backup',
    );
    expect(rotateVault.rotate).not.toHaveBeenCalled();
    expect(
      encryptedPersistence.clearPendingVaultRotation,
    ).not.toHaveBeenCalled();
  });

  it('clears the restored VMK when the session changes before verification', async () => {
    const restored = new Uint8Array(32).fill(9);
    vi.mocked(recoveryCode.restore).mockResolvedValue(restored);
    const generations = [1, 1, 1, 1, 2].values();
    vi.mocked(encryptedPersistence.getGeneration).mockImplementation(() => {
      return generations.next().value ?? 2;
    });

    await expect(vaultRotation.rotate(buildRotationInput())).rejects.toThrow(
      'Vault operation session changed',
    );
    expect(restored.every((byte) => byte === 0)).toBe(true);
    expect(encryptedPersistence.rotateVaultKeys).not.toHaveBeenCalled();
    expect(rotateVault.rotate).not.toHaveBeenCalled();
  });
});
