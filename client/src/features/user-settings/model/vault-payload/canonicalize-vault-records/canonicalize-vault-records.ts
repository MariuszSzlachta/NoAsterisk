import type { VaultRecords } from '#features/user-settings/model/vault-payload';
import { canonicalizeJsonValue } from '#features/user-settings/model/vault-payload/canonicalize-json-value';
import { sortVaultRecords } from '#features/user-settings/model/vault-payload/sort-vault-records';

export const canonicalizeVaultRecords = (records: VaultRecords): string =>
  canonicalizeJsonValue({
    transactions: sortVaultRecords(records.transactions),
    rules: sortVaultRecords(records.rules),
    categories: sortVaultRecords(records.categories),
    budgets: sortVaultRecords(records.budgets),
    periodHistory: sortVaultRecords(records.periodHistory),
    importHistory: sortVaultRecords(records.importHistory),
  });
