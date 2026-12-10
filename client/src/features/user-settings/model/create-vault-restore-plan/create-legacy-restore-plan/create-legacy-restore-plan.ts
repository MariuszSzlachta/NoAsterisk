import { hasUniqueValidRecords } from '#features/user-settings/model/create-vault-restore-plan/has-unique-valid-records';
import type { VaultRestorePlan } from '#features/user-settings/model/create-vault-restore-plan/types';
import type {
  DecryptedVaultPayload,
  LegacyRestorableVaultPayload,
  VaultRuleRecord,
  VaultTransactionRecord,
} from '#features/user-settings/model/vault-payload';
import {
  isStrictRule,
  isStrictTransaction,
} from '#features/user-settings/model/vault-payload/is-vault-payload';

export const createLegacyRestorePlan = (
  payload: DecryptedVaultPayload,
): VaultRestorePlan | undefined => {
  if (payload.schemaVersion !== 0 || payload.hasInvalidRecords === true) {
    return undefined;
  }

  if (
    !hasUniqueValidRecords(
      payload.transactions,
      isStrictTransaction,
      (record: VaultTransactionRecord) => record.id,
    ) ||
    !hasUniqueValidRecords(
      payload.rules,
      isStrictRule,
      (record: VaultRuleRecord) => record.id,
    )
  ) {
    return undefined;
  }

  const restorablePayload: LegacyRestorableVaultPayload = {
    schemaVersion: 0,
    transactions: payload.transactions,
    rules: payload.rules,
  };

  return { payload: restorablePayload };
};
