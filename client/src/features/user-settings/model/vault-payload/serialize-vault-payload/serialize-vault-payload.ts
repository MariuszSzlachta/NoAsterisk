import type { VaultPayload } from '#features/user-settings/model/vault-payload';
import { canonicalizeJsonValue } from '#features/user-settings/model/vault-payload/canonicalize-json-value';
import { sortVaultRecords } from '#features/user-settings/model/vault-payload/sort-vault-records';

export const serializeVaultPayload = (payload: VaultPayload): string =>
  canonicalizeJsonValue({
    schemaVersion: payload.schemaVersion,
    createdAt: payload.createdAt,
    transactions: sortVaultRecords(payload.transactions),
    rules: sortVaultRecords(payload.rules),
    categories: sortVaultRecords(payload.categories),
    budgets: sortVaultRecords(payload.budgets),
    periodHistory: sortVaultRecords(payload.periodHistory),
    importHistory: sortVaultRecords(payload.importHistory),
  });
