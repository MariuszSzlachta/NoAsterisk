export {
  AES_KEY_LENGTH,
  AES_GCM_ALGORITHM,
  AAD_PREFIX,
  CRYPTO_VERSION,
  IV_LENGTH,
  PBKDF2_ITERATIONS,
  PBKDF2_ALGORITHM,
  SALT_LENGTH,
  SHA_256_ALGORITHM,
  SHA_256_HEX_LENGTH,
  SENTINEL_COLLECTION,
  SENTINEL_ID,
  SENTINEL_VALUE,
  createPersistenceCryptoError,
  createPersistenceLockedError,
  derivePersistenceKey,
  composeRecordAad,
  createSentinel,
  decryptBytes,
  decryptRecord,
  encryptBytes,
  encryptRecord,
  isEncryptedRecordEnvelope,
  isSha256Hex,
  verifySentinel,
} from '#shared/adapters/persistence/crypto';
export {
  BudgetDatabase,
  VaultV2Database,
  createVaultV2Repository,
  rotateVaultRecords,
  ENCRYPTED_DATABASE_NAME,
  getAccountDatabaseName,
  encryptedDatabase,
  createEncryptedDexieRepository,
  deleteMatchingRecords,
  putManyIfAbsentWithRelated,
} from '#shared/adapters/persistence/dexie';
export type { VaultV2RotationJournal } from '#shared/adapters/persistence/dexie';
export {
  LEGACY_SOURCES,
  migrateLegacyLocalStorage,
  isBudgetRecord,
  isCategoryInfo,
  isImportProfileRecord,
  isPeriodHistoryRecord,
  isRuleRecord,
  isStoredTransaction,
} from '#shared/adapters/persistence/migrations';
export type { LegacyMigrationResult } from '#shared/adapters/persistence/migrations';
export {
  IMPORT_HISTORY_COLLECTION,
  TRANSACTIONS_COLLECTION,
  PERSISTENCE_CRYPTO_VERSION,
  PERSISTENCE_SCHEMA_VERSION,
  DATABASE_METADATA_ID,
} from '#shared/adapters/persistence/ports';
export type {
  EncryptedRepository,
  EncryptedWriteResult,
  EncryptedRecordDeletion,
  EncryptedCollectionWriteIfAbsent,
  EncryptedRelatedWrite,
  DatabaseMetadataRecord,
  EncryptedCollectionWrite,
  EncryptedRecordEnvelope,
  ImportProfileRecord,
  PersistenceCollection,
} from '#shared/adapters/persistence/ports';
export {
  createEncryptedPersistence,
  encryptedPersistence,
} from '#shared/adapters/persistence/session';
export type {
  EncryptedPersistence,
  PersistentStorageStatus,
  PersistenceSessionSnapshot,
  PersistenceSessionStatus,
} from '#shared/adapters/persistence/session';
export { persistenceSyncMetadata } from '#shared/adapters/persistence/sync-metadata';
export type {
  PersistenceSyncMetadata,
  PersistenceSyncMetadataService,
} from '#shared/adapters/persistence/sync-metadata';
export { persistInBackground } from '#shared/adapters/persistence/persist-in-background';
