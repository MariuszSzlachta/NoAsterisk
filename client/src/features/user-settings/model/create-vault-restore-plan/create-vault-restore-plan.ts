import { createLegacyRestorePlan } from '#features/user-settings/model/create-vault-restore-plan/create-legacy-restore-plan';
import type { VaultRestorePlan } from '#features/user-settings/model/create-vault-restore-plan/types';
import type { DecryptedVaultPayload } from '#features/user-settings/model/vault-payload';
import { isVaultPayload } from '#features/user-settings/model/vault-payload/is-vault-payload';

export const createVaultRestorePlan = (
  payload: DecryptedVaultPayload,
): VaultRestorePlan | undefined => {
  if (payload.schemaVersion === 1) {
    return isVaultPayload(payload) ? { payload } : undefined;
  }

  return createLegacyRestorePlan(payload);
};
