import type { VaultRecords } from '#features/user-settings/model/vault-payload';

export const areVaultRecordsCurrent = (
  current: VaultRecords,
  captured: VaultRecords,
): boolean =>
  current.transactions === captured.transactions &&
  current.rules === captured.rules &&
  current.categories === captured.categories &&
  current.budgets === captured.budgets &&
  current.periodHistory === captured.periodHistory &&
  current.importHistory === captured.importHistory;
