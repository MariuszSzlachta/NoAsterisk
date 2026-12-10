import type { EncryptedPersistence } from '#shared/adapters/persistence/session/session-types';

export type VaultContext = Parameters<
  EncryptedPersistence['readVaultLocalShare']
>[0];
