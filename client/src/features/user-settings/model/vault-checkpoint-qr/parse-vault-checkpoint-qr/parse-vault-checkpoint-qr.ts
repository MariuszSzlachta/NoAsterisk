import type { VaultCheckpointQr } from '#features/user-settings/model/vault-checkpoint-qr/types';
import { VAULT_CHECKPOINT_MAX_BYTES } from '#features/user-settings/model/vault-checkpoint-qr/vault-checkpoint-max-bytes';
import { vaultCheckpointQrSchema } from '#features/user-settings/model/vault-checkpoint-qr/vault-checkpoint-qr-schema';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const parseVaultCheckpointQr = (text: string): VaultCheckpointQr => {
  if (
    text.length > VAULT_CHECKPOINT_MAX_BYTES ||
    new TextEncoder().encode(text).length > VAULT_CHECKPOINT_MAX_BYTES
  ) {
    throw new Error('Vault checkpoint QR is too large');
  }

  const value = parseJsonValue(text);
  if (value === undefined) {
    throw new Error('Vault checkpoint QR is not valid JSON');
  }

  return vaultCheckpointQrSchema.parse(value);
};
