import {
  VAULT_SCHEMA_VERSION,
  type VaultPayload,
  type VaultRecords,
} from '#features/user-settings/model/vault-payload';
import { sortVaultRecords } from '#features/user-settings/model/vault-payload/sort-vault-records';

export const createVaultPayload = (
  records: VaultRecords,
  createdAt: string = new Date().toISOString(),
): VaultPayload => {
  return {
    schemaVersion: VAULT_SCHEMA_VERSION,
    createdAt,
    transactions: sortVaultRecords(records.transactions),
    rules: sortVaultRecords(records.rules),
    categories: sortVaultRecords(records.categories),
    budgets: sortVaultRecords(records.budgets),
    periodHistory: sortVaultRecords(records.periodHistory),
    importHistory: sortVaultRecords(records.importHistory),
  };
};
