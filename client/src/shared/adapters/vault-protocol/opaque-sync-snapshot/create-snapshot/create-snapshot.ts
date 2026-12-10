import { encodeOpaqueSnapshotTransport } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/encode-transport';
import type {
  CreatedSyncSnapshot,
  SyncSnapshotInput,
} from '#shared/adapters/vault-protocol/opaque-sync-snapshot/types';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';

export const createSyncSnapshot = async (
  input: SyncSnapshotInput,
): Promise<CreatedSyncSnapshot> => {
  if (!Number.isSafeInteger(input.revision) || input.revision < 1) {
    throw new Error('Invalid sync revision');
  }

  const envelope = await vaultProtocol.createSnapshot(
    input.plaintext,
    {
      accountId: input.context.accountId,
      workspaceId: input.context.workspaceId,
      vaultId: input.context.vaultId,
      keyId: input.context.keyId,
      formatVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      revision: input.revision,
      previousEnvelopeHash: input.previousEnvelopeHash,
      createdByDeviceId: input.context.deviceId,
      createdAt: input.createdAt ?? new Date().toISOString(),
      nonce: '',
    },
    input.syncKey,
    input.signingKey,
  );
  return {
    transport: encodeOpaqueSnapshotTransport(JSON.stringify(envelope)),
    envelope,
    state: {
      revision: envelope.header.revision,
      envelopeHash: await vaultProtocol.hashEnvelope(envelope),
    },
  };
};
