import 'fake-indexeddb/auto';

import { describe, expect, it } from 'vitest';

import { VaultV2Database } from '#shared/adapters/persistence/dexie/vault-v2-database';
import type {
  VaultV2EnvelopeHeader,
  VaultV2Metadata,
} from '#shared/adapters/persistence/dexie/vault-v2-database/types';
import { createVaultLocalShareStore } from '#shared/adapters/persistence/session/create-vault-local-share-store';
import type { VaultContext } from '#shared/adapters/persistence/session/create-vault-local-share-store/matches-vault-context/matches-vault-context/types';

describe('createVaultLocalShareStore', () => {
  it('stores, reads and removes a key for the matching vault context', async () => {
    const context: VaultContext = {
      accountId: `account-${crypto.randomUUID()}`,
      workspaceId: crypto.randomUUID(),
      vaultId: crypto.randomUUID(),
      keyId: 'key-a',
      deviceId: 'device-a',
    };
    const database = new VaultV2Database(
      context.accountId,
      context.workspaceId,
      context.vaultId,
    );
    const header: VaultV2EnvelopeHeader = {
      ...context,
      collection: 'sentinel',
      recordId: 'key-check',
      formatVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
      nonce: 'fixture-nonce',
    };
    const metadata: VaultV2Metadata = {
      id: 'vault',
      protocolVersion: 2,
      accountId: context.accountId,
      workspaceId: context.workspaceId,
      vaultId: context.vaultId,
      keyId: context.keyId,
      deviceId: context.deviceId,
      createdAt: 1,
      signingKeyPair: await crypto.subtle.generateKey(
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['sign', 'verify'],
      ),
      sentinel: { header, ciphertext: 'fixture-sentinel' },
    };
    const store = createVaultLocalShareStore();
    const localShare = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );

    try {
      await database.metadata.put(metadata);
      await store.store(context, localShare);

      expect(await store.read(context)).toMatchObject({
        algorithm: { name: 'AES-GCM' },
        extractable: false,
      });
      await store.remove(context);
      expect(await store.read(context)).toBeUndefined();
    } finally {
      database.close();
      await database.delete();
    }
  });
});
