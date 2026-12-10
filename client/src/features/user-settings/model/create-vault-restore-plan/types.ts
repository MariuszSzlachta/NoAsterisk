import type {
  RestorableVaultPayload,
  LegacyRestorableVaultPayload as SourceLegacyRestorableVaultPayload,
  VaultRuleRecord as SourceVaultRuleRecord,
  VaultTransactionRecord as SourceVaultTransactionRecord,
} from '#features/user-settings/model/vault-payload';

export interface VaultRestorePlan {
  readonly payload: RestorableVaultPayload;
}

export type LegacyRestorableVaultPayload = SourceLegacyRestorableVaultPayload;
export type VaultRuleRecord = SourceVaultRuleRecord;
export type VaultTransactionRecord = SourceVaultTransactionRecord;
