import { beforeEach, describe, expect, it, vi } from 'vitest';

import { synchronizeVault } from '#features/user-settings/api/synchronize-vault';
import type {
  VaultSyncOptions,
  VaultSyncResult,
} from '#features/user-settings/api/synchronize-vault/types';
import type { VaultRecords } from '#features/user-settings/model/vault-payload';
import type {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';
import type { assertSnapshotBinding } from '#shared/adapters/vault-protocol/assert-snapshot-binding';
import type { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';
import type { opaqueSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot';
import type { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { ApiError } from '#shared/api';
import type { syncSnapshotApi } from '#shared/api/vault-protocol/sync-snapshot-api';

const mocks = vi.hoisted(() => {
  return {
    metadata: vi.fn<typeof persistenceSyncMetadata.get>(() => ({
      observedRevision: 1,
      lastSuccessfulSyncRevision: 1,
      lastSuccessfulSyncAt: '2026-09-11T00:00:00.000Z',
      isDirty: true,
      highWaterEnvelopeHash: 'hash-1',
      mutationVersion: 10,
    })),
    syncGet: vi.fn<typeof syncSnapshotApi.get>(),
    syncPut: vi.fn<typeof syncSnapshotApi.put>(),
    openEnvelope: vi.fn<typeof opaqueSyncSnapshot.openEnvelope>(),
    create: vi.fn<typeof opaqueSyncSnapshot.create>(),
    markSynced: vi.fn<typeof persistenceSyncMetadata.markSynced>(),
    metadataSubscribers: new Set<() => void>(),
    subscribe: vi.fn<typeof encryptedPersistence.subscribe>(),
    isUnlocked: vi.fn<typeof encryptedPersistence.isUnlocked>(() => true),
    getGeneration: vi.fn<typeof encryptedPersistence.getGeneration>(() => 1),
    importPublicJwk: vi.fn<typeof deviceSigningKey.importPublicJwk>(),
    requireVaultSyncMaterial:
      vi.fn<typeof encryptedPersistence.requireVaultSyncMaterial>(),
  };
});

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    requireVaultSyncMaterial: mocks.requireVaultSyncMaterial,
    subscribe: mocks.subscribe,
    isUnlocked: mocks.isUnlocked,
    getGeneration: mocks.getGeneration,
  },
  persistenceSyncMetadata: {
    get: mocks.metadata,
    markSynced: mocks.markSynced,
    subscribe: (listener: () => void): (() => void) => {
      mocks.metadataSubscribers.add(listener);
      return () => {
        mocks.metadataSubscribers.delete(listener);
      };
    },
  },
}));
vi.mock('#shared/api/vault-protocol/sync-snapshot-api', () => ({
  syncSnapshotApi: { get: mocks.syncGet, put: mocks.syncPut },
}));
vi.mock('#shared/adapters/vault-protocol/opaque-sync-snapshot', () => ({
  opaqueSyncSnapshot: {
    openEnvelope: mocks.openEnvelope,
    create: mocks.create,
  },
}));
vi.mock('#shared/adapters/vault-protocol/device-signing-key', () => ({
  deviceSigningKey: {
    exportPublicJwk: vi
      .fn<typeof deviceSigningKey.exportPublicJwk>()
      .mockResolvedValue({
        kty: 'EC',
        crv: 'P-256',
        x: 'public-x',
        y: 'public-y',
      }),
    importPublicJwk: mocks.importPublicJwk,
  },
}));
vi.mock('#shared/adapters/vault-protocol/assert-snapshot-binding', () => ({
  assertSnapshotBinding: vi
    .fn<typeof assertSnapshotBinding>()
    .mockResolvedValue(undefined),
}));

const remote = {
  vaultId: 'vault',
  keyId: 'key',
  deviceId: 'device',
  revision: 1,
  previousEnvelopeHash: '',
  envelopeHash: 'hash-1',
  header: JSON.stringify({
    accountId: 'account',
    workspaceId: 'workspace',
    vaultId: 'vault',
    keyId: 'key',
    deviceId: 'device',
    formatVersion: 2,
    cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    revision: 1,
    previousEnvelopeHash: '',
    createdByDeviceId: 'device',
    createdAt: '2026-09-11T00:00:00.000Z',
    nonce: 'nonce',
  }),
  ciphertext: 'ciphertext',
  signature: 'signature',
  signingPublicKey: '{"kty":"EC","crv":"P-256","x":"public-x","y":"public-y"}',
  createdAt: '2026-09-11T00:00:00.000Z',
};

const EMPTY_VAULT_RECORDS: VaultRecords = {
  transactions: [],
  rules: [],
  categories: [],
  budgets: [],
  periodHistory: [],
  importHistory: [],
};

const synchronize = (
  options: Omit<VaultSyncOptions, 'records'> = {},
): Promise<VaultSyncResult> =>
  synchronizeVault({ ...options, records: EMPTY_VAULT_RECORDS });

describe('synchronizeVault', () => {
  beforeEach(async () => {
    const syncKey = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    const pair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign', 'verify'],
    );
    mocks.requireVaultSyncMaterial.mockReturnValue({
      context: {
        accountId: 'account',
        workspaceId: 'workspace',
        vaultId: 'vault',
        keyId: 'key',
        deviceId: 'device',
      },
      syncKey,
      signingKey: pair.privateKey,
      verifyKey: pair.publicKey,
    });
    mocks.subscribe.mockReturnValue(() => undefined);
    mocks.metadata.mockReturnValue({
      observedRevision: 1,
      lastSuccessfulSyncRevision: 1,
      lastSuccessfulSyncAt: '2026-09-11T00:00:00.000Z',
      isDirty: true,
      highWaterEnvelopeHash: 'hash-1',
      mutationVersion: 10,
    });
    mocks.markSynced.mockClear();
    mocks.syncGet.mockReset();
    mocks.syncPut.mockReset();
    mocks.importPublicJwk.mockReset().mockResolvedValue(pair.publicKey);
    mocks.openEnvelope.mockReset().mockResolvedValue('{}');
    const createdHeader: Parameters<typeof vaultProtocol.createSnapshot>[1] = {
      accountId: 'account',
      workspaceId: 'workspace',
      vaultId: 'vault',
      keyId: 'key',
      formatVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      revision: 2,
      previousEnvelopeHash: 'hash-1',
      createdByDeviceId: 'device',
      createdAt: '2026-09-11T00:00:00.000Z',
      nonce: 'nonce',
    };
    const createdEnvelope: Awaited<
      ReturnType<typeof vaultProtocol.createSnapshot>
    > = {
      header: createdHeader,
      ciphertext: 'new-ciphertext',
      signature: 'new-signature',
    };
    mocks.create.mockReset().mockResolvedValue({
      transport: 'created-transport',
      envelope: createdEnvelope,
      state: { revision: 2, envelopeHash: 'hash-2' },
    });
    mocks.syncPut.mockResolvedValue({
      status: 'saved',
      revision: 2,
      envelopeHash: 'hash-2',
    });
  });

  it('does not write when local data is clean', async () => {
    mocks.metadata.mockReturnValue({ ...mocks.metadata(), isDirty: false });
    mocks.syncGet.mockResolvedValue({ status: 'available', snapshot: remote });

    await expect(synchronize()).resolves.toEqual({
      status: 'noop',
      snapshot: remote,
    });
    expect(mocks.syncPut).not.toHaveBeenCalled();
  });

  it('refuses an automatic overwrite when the server is newer', async () => {
    mocks.syncGet.mockResolvedValue({
      status: 'available',
      snapshot: { ...remote, revision: 2, envelopeHash: 'remote-newer' },
    });

    await expect(synchronize()).resolves.toMatchObject({
      status: 'conflict',
    });
    expect(mocks.openEnvelope).not.toHaveBeenCalled();
    expect(mocks.syncPut).not.toHaveBeenCalled();
  });

  it('requires a checkpoint for a gap even when force is requested', async () => {
    const snapshot = {
      ...remote,
      revision: 3,
      previousEnvelopeHash: remote.envelopeHash,
    };
    mocks.syncGet.mockResolvedValue({ status: 'available', snapshot });
    await expect(synchronize({ force: true })).resolves.toEqual({
      status: 'recovery-required',
      snapshot,
    });
    await expect(synchronize()).resolves.toEqual({
      status: 'recovery-required',
      snapshot,
    });
    expect(mocks.syncPut).not.toHaveBeenCalled();
    expect(mocks.markSynced).not.toHaveBeenCalled();
  });

  it('acknowledges the exact upload after a lost response and covers only its mutations', async () => {
    mocks.syncGet.mockResolvedValue({ status: 'available', snapshot: remote });
    mocks.syncPut.mockRejectedValueOnce(new Error('Connection lost'));
    await expect(synchronize()).rejects.toThrow('Connection lost');
    const uploaded = mocks.syncPut.mock.calls[0]?.[0];
    if (!uploaded) {
      throw new Error('Expected the attempted upload to be recorded');
    }

    const metadata = mocks.metadata();
    mocks.metadata.mockReturnValue({
      ...metadata,
      mutationVersion: metadata.mutationVersion + 1,
    });
    mocks.syncGet.mockResolvedValue({
      status: 'available',
      snapshot: uploaded,
    });
    await expect(synchronize()).resolves.toMatchObject({
      status: 'saved',
      snapshot: { revision: 2, envelopeHash: 'hash-2' },
    });
    expect(mocks.syncPut).toHaveBeenCalledTimes(1);
    expect(mocks.markSynced).toHaveBeenCalledWith(
      2,
      expect.any(String),
      'hash-2',
      10,
    );
  });

  it('keeps a different envelope at the attempted revision in conflict', async () => {
    mocks.syncGet.mockResolvedValue({ status: 'available', snapshot: remote });
    mocks.syncPut.mockRejectedValueOnce(new Error('Connection lost'));
    await expect(synchronize()).rejects.toThrow('Connection lost');
    mocks.syncGet.mockResolvedValue({
      status: 'available',
      snapshot: { ...remote, revision: 2, envelopeHash: 'another-writer' },
    });
    await expect(synchronize()).resolves.toMatchObject({
      status: 'conflict',
    });
    expect(mocks.syncPut).toHaveBeenCalledTimes(1);
    expect(mocks.markSynced).not.toHaveBeenCalled();
  });

  it('resends the original encrypted upload when its first acknowledgement was lost before commit', async () => {
    mocks.syncGet.mockResolvedValue({ status: 'available', snapshot: remote });
    mocks.syncPut.mockRejectedValueOnce(new Error('Connection lost'));
    await expect(synchronize()).rejects.toThrow('Connection lost');
    const uploaded = mocks.syncPut.mock.calls[0]?.[0];
    if (!uploaded) {
      throw new Error('Expected the attempted upload to be recorded');
    }

    const metadata = mocks.metadata();
    mocks.metadata.mockReturnValue({
      ...metadata,
      mutationVersion: metadata.mutationVersion + 1,
    });
    mocks.syncGet.mockResolvedValueOnce({
      status: 'available',
      snapshot: remote,
    });
    mocks.syncPut.mockRejectedValueOnce(
      new ApiError('Revision already saved', 409),
    );
    mocks.syncGet.mockResolvedValueOnce({
      status: 'available',
      snapshot: uploaded,
    });
    await expect(synchronize()).resolves.toMatchObject({
      status: 'saved',
    });
    expect(mocks.create).toHaveBeenCalledOnce();
    expect(mocks.syncPut.mock.calls[1]?.[0]).toBe(uploaded);
    expect(mocks.markSynced).toHaveBeenCalledWith(
      2,
      expect.any(String),
      'hash-2',
      10,
    );
  });

  it('discards an old upload if a restore has already made the local vault clean', async () => {
    mocks.syncGet.mockResolvedValue({ status: 'available', snapshot: remote });
    mocks.syncPut.mockRejectedValueOnce(new Error('Connection lost'));
    await expect(synchronize()).rejects.toThrow('Connection lost');

    mocks.metadata.mockReturnValue({ ...mocks.metadata(), isDirty: false });
    mocks.metadataSubscribers.forEach((listener) => {
      listener();
    });
    const metadata = mocks.metadata();
    mocks.metadata.mockReturnValue({
      ...metadata,
      isDirty: true,
      mutationVersion: metadata.mutationVersion + 2,
    });
    await expect(synchronize()).resolves.toMatchObject({
      status: 'saved',
    });
    expect(mocks.create).toHaveBeenCalledTimes(2);
    expect(mocks.markSynced).toHaveBeenCalledWith(
      2,
      expect.any(String),
      'hash-2',
      12,
    );
  });

  it('verifies the current high-water snapshot and writes the next CAS revision', async () => {
    mocks.syncGet.mockResolvedValue({ status: 'available', snapshot: remote });

    await expect(synchronize()).resolves.toMatchObject({
      status: 'saved',
      snapshot: { revision: 2, envelopeHash: 'hash-2' },
    });
    expect(mocks.importPublicJwk).toHaveBeenCalledWith(
      JSON.parse(remote.signingPublicKey),
    );
    expect(mocks.openEnvelope).toHaveBeenCalledOnce();
    expect(mocks.syncPut).toHaveBeenCalledWith(
      expect.objectContaining({ revision: 2, previousEnvelopeHash: 'hash-1' }),
      1,
      expect.any(AbortSignal),
    );
    expect(mocks.markSynced).toHaveBeenCalledWith(
      2,
      expect.any(String),
      'hash-2',
      10,
    );
  });

  it('aborts the network operation when the vault session is locked', async () => {
    const onSessionChange = vi.fn<() => void>();
    mocks.subscribe.mockImplementationOnce((listener: () => void) => {
      onSessionChange.mockImplementation(listener);
      return () => undefined;
    });
    mocks.syncGet.mockImplementationOnce(
      (_vaultId: string, signal?: AbortSignal) =>
        new Promise((_resolve, reject) => {
          signal?.addEventListener('abort', () => {
            reject(new Error('aborted'));
          });
        }),
    );

    const pending = synchronize();
    await vi.waitFor(() => {
      expect(mocks.syncGet).toHaveBeenCalled();
    });
    mocks.isUnlocked.mockReturnValueOnce(false);
    onSessionChange();
    await expect(pending).rejects.toThrow('aborted');
    expect(mocks.syncPut).not.toHaveBeenCalled();
  });
});
