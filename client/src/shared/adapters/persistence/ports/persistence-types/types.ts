import type { DATABASE_METADATA_ID } from '#shared/adapters/persistence/ports/persistence-types/database-metadata-id';
import type { PERSISTENCE_CRYPTO_VERSION } from '#shared/adapters/persistence/ports/persistence-types/persistence-crypto-version';
import type { PERSISTENCE_SCHEMA_VERSION } from '#shared/adapters/persistence/ports/persistence-types/persistence-schema-version';

export type PersistenceCollection =
  | 'transactions'
  | 'rules'
  | 'categories'
  | 'budgets'
  | 'period-history'
  | 'import-profiles'
  | 'import-history'
  | 'sentinel';

export interface EncryptedRecordEnvelope {
  readonly id: string;
  readonly collection: PersistenceCollection;
  readonly ciphertext: ArrayBuffer;
  readonly iv: ArrayBuffer;
  readonly cryptoVersion: typeof PERSISTENCE_CRYPTO_VERSION;
  readonly updatedAt: number;
}

export interface DatabaseMetadataRecord {
  readonly id: typeof DATABASE_METADATA_ID;
  readonly salt: ArrayBuffer;
  readonly schemaVersion: typeof PERSISTENCE_SCHEMA_VERSION;
  readonly cryptoVersion: typeof PERSISTENCE_CRYPTO_VERSION;
  readonly sentinel: EncryptedRecordEnvelope;
  readonly legacyMigration: 'pending' | 'complete';
  readonly updatedAt: number;
}

export interface EncryptedCollectionWrite {
  readonly collection: PersistenceCollection;
  readonly records: ReadonlyArray<object>;
}

/** Reserved for the future import-profile feature; no such store exists yet. */
export interface ImportProfileRecord {
  readonly id: string;
  readonly name: string;
  readonly columnMapping: Readonly<Record<string, string>>;
  readonly createdAt: string;
}
