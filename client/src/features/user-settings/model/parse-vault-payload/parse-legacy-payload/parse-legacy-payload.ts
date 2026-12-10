import { parseLegacyCollection } from '#features/user-settings/model/parse-vault-payload/parse-legacy-collection';
import type { LegacyVaultPayload } from '#features/user-settings/model/vault-payload';
import type { JsonObject } from '#shared/types/json-value';

export const parseLegacyPayload = (parsed: JsonObject): LegacyVaultPayload => {
  const transactions = parseLegacyCollection(parsed, 'transactions');
  const rules = parseLegacyCollection(parsed, 'rules');

  return {
    schemaVersion: 0,
    createdAt: '',
    transactions: transactions.records,
    rules: rules.records,
    categories: [],
    budgets: [],
    periodHistory: [],
    importHistory: [],
    hasInvalidRecords:
      transactions.hasInvalidRecords || rules.hasInvalidRecords,
  };
};
