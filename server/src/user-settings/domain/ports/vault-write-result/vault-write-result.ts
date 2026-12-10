import { Vault } from '@user-settings/domain/vault';

export type VaultWriteResult =
  | { readonly status: 'saved'; readonly vault: Vault }
  | { readonly status: 'conflict' };
