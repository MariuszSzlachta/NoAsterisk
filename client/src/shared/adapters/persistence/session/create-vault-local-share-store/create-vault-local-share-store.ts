import { VaultV2Database } from '#shared/adapters/persistence/dexie';
import { matchesVaultContext } from '#shared/adapters/persistence/session/create-vault-local-share-store/matches-vault-context';
import type { VaultContext } from '#shared/adapters/persistence/session/create-vault-local-share-store/matches-vault-context/matches-vault-context/types';
import type { EncryptedPersistence } from '#shared/adapters/persistence/session/session-types';

export const createVaultLocalShareStore = (): {
  readonly read: EncryptedPersistence['readVaultLocalShare'];
  readonly remove: EncryptedPersistence['removeVaultLocalShare'];
  readonly store: EncryptedPersistence['storeVaultLocalShare'];
} => ({
  read: async (context: VaultContext): Promise<CryptoKey | undefined> => {
    const database = new VaultV2Database(
      context.accountId,
      context.workspaceId,
      context.vaultId,
    );
    await database.open();
    try {
      const metadata = await database.metadata.get('vault');
      return matchesVaultContext(metadata, context, true)
        ? metadata?.localShare
        : undefined;
    } finally {
      database.close();
    }
  },
  remove: async (context: VaultContext): Promise<void> => {
    const database = new VaultV2Database(
      context.accountId,
      context.workspaceId,
      context.vaultId,
    );
    await database.open();
    try {
      const metadata = await database.metadata.get('vault');
      if (
        !matchesVaultContext(metadata, context, false) ||
        metadata === undefined
      ) {
        return;
      }

      const withoutLocalShare = { ...metadata };
      Reflect.deleteProperty(withoutLocalShare, 'localShare');
      await database.metadata.put(withoutLocalShare);
    } finally {
      database.close();
    }
  },
  store: async (
    context: VaultContext,
    localShare: CryptoKey,
  ): Promise<void> => {
    const database = new VaultV2Database(
      context.accountId,
      context.workspaceId,
      context.vaultId,
    );
    await database.open();
    try {
      const metadata = await database.metadata.get('vault');
      if (
        !matchesVaultContext(metadata, context, false) ||
        metadata === undefined
      ) {
        throw new Error('Vault metadata context mismatch');
      }

      await database.metadata.put({ ...metadata, localShare });
    } finally {
      database.close();
    }
  },
});
