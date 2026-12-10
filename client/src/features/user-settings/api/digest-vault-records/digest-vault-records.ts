import type { VaultRecords } from '#features/user-settings/model/vault-payload';
import { canonicalizeVaultRecords } from '#features/user-settings/model/vault-payload/canonicalize-vault-records';

export const digestVaultRecords = async (
  records: VaultRecords,
): Promise<string> => {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(canonicalizeVaultRecords(records)),
  );

  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};
