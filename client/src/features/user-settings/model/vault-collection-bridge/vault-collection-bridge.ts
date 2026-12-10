import type {
  RestorableVaultPayload,
  VaultRecords,
} from '#features/user-settings/model/vault-payload';

export interface VaultCollectionBridge {
  readonly useRecords: () => VaultRecords;
  readonly getRecords: () => VaultRecords;
  readonly publish: (payload: RestorableVaultPayload) => void;
}
