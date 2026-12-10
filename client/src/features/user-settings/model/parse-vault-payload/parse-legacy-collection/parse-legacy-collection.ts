import { isValidVaultItem } from '#features/user-settings/model/parse-vault-payload/is-valid-vault-item';
import type { LegacyCollectionRecords } from '#features/user-settings/model/parse-vault-payload/types';
import { VaultPayloadError } from '#features/user-settings/model/vault-payload-error';
import { isJsonArray } from '#shared/lib/is-json-array';
import type { JsonObject } from '#shared/types/json-value';

export const parseLegacyCollection = (
  parsed: JsonObject,
  key: 'transactions' | 'rules',
): LegacyCollectionRecords => {
  const raw = parsed[key];
  if (raw === undefined) {
    return { records: [], hasInvalidRecords: false };
  }

  if (!isJsonArray(raw)) {
    throw new VaultPayloadError(`Legacy vault section "${key}" is invalid`);
  }

  return {
    records: raw.filter(isValidVaultItem),
    hasInvalidRecords: raw.some((item) => !isValidVaultItem(item)),
  };
};
