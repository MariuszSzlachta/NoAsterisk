import { z } from 'zod';

import { VaultPayloadError } from '#features/user-settings/model/vault-payload-error';
import type { JsonValue } from '#shared/types/json-value';

export const parseVaultJson = (plaintext: string): JsonValue => {
  try {
    return z.json().parse(JSON.parse(plaintext));
  } catch {
    throw new VaultPayloadError('Vault payload is not valid JSON');
  }
};
