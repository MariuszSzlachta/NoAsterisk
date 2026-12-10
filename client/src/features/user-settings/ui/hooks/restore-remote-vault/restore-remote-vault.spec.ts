import 'fake-indexeddb/auto';

import { afterEach, describe, expect, it, vi } from 'vitest';

import type { RemoteVaultSnapshot } from '#features/user-settings/api/synchronize-vault/types';
import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import {
  createVaultPayload,
  serializeVaultPayload,
  type VaultRecords,
} from '#features/user-settings/model/vault-payload';
import { captureVaultRestoreScope as captureWithCollections } from '#features/user-settings/ui/hooks/capture-vault-restore-scope';
import type { VaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope/types';
import { restoreRemoteVault as restoreWithCollections } from '#features/user-settings/ui/hooks/restore-remote-vault';
import type { VaultCheckpointRestore } from '#features/user-settings/ui/hooks/restore-remote-vault/types';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';
import { VaultV2Database } from '#shared/adapters/persistence/dexie';
import { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';
import { opaqueSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { apiClient } from '#shared/api';
import type { JsonValue } from '#shared/types/json-value';

const records: VaultRecords = {
  transactions: [],
  rules: [],
  categories: [],
  budgets: [],
  periodHistory: [],
  importHistory: [],
};
const collections: VaultCollectionBridge = {
  useRecords: () => records,
  getRecords: () => records,
  publish: () => undefined,
};
const captureVaultRestoreScope = (): VaultRestoreScope =>
  captureWithCollections(collections);
const restoreRemoteVault = (recovery?: VaultCheckpointRestore): Promise<void> =>
  restoreWithCollections(collections, recovery);

const databases = vi.fn<(database: VaultV2Database) => void>();
const buildRemoteVault = async (
  revision = 1,
): Promise<RemoteVaultSnapshot & Readonly<Record<string, JsonValue>>> => {
  const context = {
    accountId: `test-${crypto.randomUUID()}`,
    workspaceId: crypto.randomUUID(),
    vaultId: crypto.randomUUID(),
    keyId: crypto.randomUUID(),
    deviceId: crypto.randomUUID(),
  };
  encryptedPersistence.setAccountContext(
    context.accountId,
    context.workspaceId,
  );
  const vmk = vaultProtocol.generateVmk();
  try {
    const keys = await vaultProtocol.deriveKeys(vmk, context);
    await encryptedPersistence.unlockWithVaultKeys({ ...keys, vmk }, context);
    databases(
      new VaultV2Database(
        context.accountId,
        context.workspaceId,
        context.vaultId,
      ),
    );
    const material = encryptedPersistence.requireVaultSyncMaterial();
    const payload = createVaultPayload({
      transactions: [],
      rules: [],
      categories: [],
      budgets: [],
      periodHistory: [],
      importHistory: [],
    });
    const created = await opaqueSyncSnapshot.create({
      plaintext: serializeVaultPayload(payload),
      context,
      revision,
      previousEnvelopeHash: revision === 1 ? '' : 'intermediate-snapshot-hash',
      signingKey: material.signingKey,
      syncKey: material.syncKey,
    });
    return {
      vaultId: context.vaultId,
      keyId: context.keyId,
      deviceId: context.deviceId,
      revision,
      previousEnvelopeHash: created.envelope.header.previousEnvelopeHash,
      envelopeHash: created.state.envelopeHash,
      header: JSON.stringify(created.envelope.header),
      ciphertext: created.envelope.ciphertext,
      signature: created.envelope.signature,
      signingPublicKey: JSON.stringify(
        await deviceSigningKey.exportPublicJwk(material.verifyKey),
      ),
      createdAt: created.envelope.header.createdAt,
    };
  } finally {
    vmk.fill(0);
  }
};

afterEach(async () => {
  vi.restoreAllMocks();
  encryptedPersistence.lock();
  await Promise.all(
    databases.mock.calls.map(([database]) => database.delete()),
  );
  databases.mockClear();
});

describe('restoreRemoteVault', () => {
  it('should decrypt and acknowledge the exact remote snapshot with real vault keys', async () => {
    const snapshot = await buildRemoteVault();
    vi.spyOn(apiClient, 'get').mockResolvedValue({
      status: 'available',
      snapshot,
    });
    const version = persistenceSyncMetadata.get().mutationVersion;
    await restoreRemoteVault();
    expect(persistenceSyncMetadata.get()).toMatchObject({
      mutationVersion: version + 1,
      observedRevision: 1,
      highWaterEnvelopeHash: snapshot.envelopeHash,
      isDirty: false,
    });
  });
  it('should reject an empty response without changing the watermark', async () => {
    await buildRemoteVault();
    vi.spyOn(apiClient, 'get').mockResolvedValue({ status: 'empty' });
    const metadata = persistenceSyncMetadata.get();
    await expect(restoreRemoteVault()).rejects.toThrow('No remote snapshot');
    expect(persistenceSyncMetadata.get()).toEqual(metadata);
  });
  it('should reject unsigned transport revision changes before replacement', async () => {
    const snapshot = await buildRemoteVault();
    vi.spyOn(apiClient, 'get').mockResolvedValue({
      status: 'available',
      snapshot: { ...snapshot, revision: 999 },
    });
    const metadata = persistenceSyncMetadata.get();
    await expect(restoreRemoteVault()).rejects.toThrow('metadata mismatch');
    expect(persistenceSyncMetadata.get()).toEqual(metadata);
  });
  it('should retain newer local mutations when they commit during the remote read', async () => {
    const snapshot = await buildRemoteVault();
    vi.spyOn(apiClient, 'get').mockImplementation(() => {
      persistenceSyncMetadata.markDirty();
      return Promise.resolve({ status: 'available', snapshot });
    });
    await expect(restoreRemoteVault()).rejects.toThrow('Vault changed');
    expect(persistenceSyncMetadata.get().isDirty).toBe(true);
    expect(persistenceSyncMetadata.get().observedRevision).toBeUndefined();
  });

  it('keeps the existing floor until a checkpoint authorizes restoring the exact current snapshot', async () => {
    const snapshot = await buildRemoteVault(3);
    const context = encryptedPersistence.requireVaultSyncMaterial().context;
    persistenceSyncMetadata.markSynced(
      1,
      snapshot.createdAt,
      'hash-of-first-snapshot',
    );
    persistenceSyncMetadata.markDirty();
    const metadata = persistenceSyncMetadata.get();
    vi.spyOn(apiClient, 'get').mockResolvedValue({
      status: 'available',
      snapshot,
    });
    const request = {
      kind: 'vault-checkpoint-request',
      version: 1,
      accountId: context.accountId,
      workspaceId: context.workspaceId,
      vaultId: context.vaultId,
      keyId: context.keyId,
      destinationDeviceId: context.deviceId,
      challenge: crypto.randomUUID(),
    } satisfies VaultCheckpointRestore['request'];
    const recovery: VaultCheckpointRestore = {
      request,
      response: {
        ...request,
        kind: 'vault-checkpoint-response',
        revision: 3,
        envelopeHash: snapshot.envelopeHash,
      },
      scope: captureVaultRestoreScope(),
      preservedLocalChanges: true,
    };

    await expect(restoreRemoteVault()).rejects.toThrow('checkpoint required');
    await expect(
      restoreRemoteVault({ ...recovery, preservedLocalChanges: false }),
    ).rejects.toThrow('checkpoint does not match');
    await expect(
      restoreRemoteVault({
        ...recovery,
        response: { ...recovery.response, challenge: crypto.randomUUID() },
      }),
    ).rejects.toThrow('checkpoint does not match');
    await expect(
      restoreRemoteVault({
        ...recovery,
        response: {
          ...recovery.response,
          envelopeHash: 'different-envelope-hash',
        },
      }),
    ).rejects.toThrow('checkpoint does not match');
    expect(persistenceSyncMetadata.get()).toEqual(metadata);

    vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      status: 'available',
      snapshot: { ...snapshot, revision: 4 },
    });
    await expect(restoreRemoteVault(recovery)).rejects.toThrow(
      'checkpoint does not match',
    );
    expect(persistenceSyncMetadata.get()).toEqual(metadata);

    await restoreRemoteVault(recovery);
    expect(persistenceSyncMetadata.get()).toMatchObject({
      observedRevision: 3,
      highWaterEnvelopeHash: snapshot.envelopeHash,
      isDirty: false,
    });
    await expect(restoreRemoteVault(recovery)).rejects.toThrow('Vault changed');
  });
});
