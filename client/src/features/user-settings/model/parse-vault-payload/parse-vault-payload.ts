import { parseLegacyPayload } from '#features/user-settings/model/parse-vault-payload/parse-legacy-payload';
import { parseVaultJson } from '#features/user-settings/model/parse-vault-payload/parse-vault-json';
import {
  isVaultPayload,
  type DecryptedVaultPayload,
} from '#features/user-settings/model/vault-payload';
import { VaultPayloadError } from '#features/user-settings/model/vault-payload-error';
import { isJsonObject } from '#shared/lib/is-json-object';

export const parseVaultPayload = (plaintext: string): DecryptedVaultPayload => {
  const parsed = parseVaultJson(plaintext);
  if (!isJsonObject(parsed)) {
    throw new VaultPayloadError('Vault payload is not an object');
  }

  if (parsed.schemaVersion === undefined) {
    return parseLegacyPayload(parsed);
  }

  if (!isVaultPayload(parsed)) {
    throw new VaultPayloadError('Vault payload has an invalid schema');
  }

  return parsed;
};
