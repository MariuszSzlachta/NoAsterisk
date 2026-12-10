import type { RotationJournalDatabaseFixture } from '#shared/adapters/persistence/dexie/testing/build-rotation-journal-database/types';
import { VaultV2Database } from '#shared/adapters/persistence/dexie/vault-v2-database';
import type {
  VaultV2EnvelopeHeader,
  VaultV2Metadata,
} from '#shared/adapters/persistence/dexie/vault-v2-database/types';

export const buildRotationJournalDatabase =
  async (): Promise<RotationJournalDatabaseFixture> => {
    const accountId = `test-${crypto.randomUUID()}`;
    const workspaceId = crypto.randomUUID();
    const vaultId = crypto.randomUUID();
    const database = new VaultV2Database(accountId, workspaceId, vaultId);
    const signingKeyPair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign', 'verify'],
    );
    const createHeader = (
      collection: string,
      recordId: string,
    ): VaultV2EnvelopeHeader => ({
      accountId,
      workspaceId,
      vaultId,
      keyId: 'next-key',
      collection,
      recordId,
      formatVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      nonce: 'fixture-nonce',
    });
    const metadata: VaultV2Metadata = {
      id: 'vault',
      protocolVersion: 2,
      accountId,
      workspaceId,
      vaultId,
      keyId: 'next-key',
      deviceId: 'test-device',
      createdAt: 1,
      signingKeyPair,
      sentinel: {
        header: createHeader('sentinel', 'key-check'),
        ciphertext: 'fixture-sentinel',
      },
      pendingRotation: {
        currentKeyId: 'current-key',
        nextKeyId: 'next-key',
        idempotencyKey: 'test-rotation',
        envelopePurpose: 'device-wrap',
        envelope: 'fixture-envelope',
        currentVmkEnvelope: {
          header: createHeader('__vault_rotation__', 'next-vmk'),
          ciphertext: 'fixture-current',
        },
        nextVmkEnvelope: {
          header: createHeader('__vault_rotation__', 'next-vmk'),
          ciphertext: 'fixture-next',
        },
      },
    };
    try {
      await database.metadata.put(metadata);
      return { database, metadata };
    } catch (error) {
      await database.delete();
      throw error;
    }
  };
