import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import { isValidDateString } from '#features/user-settings/model/vault-payload/is-vault-payload/is-valid-date-string';
import type { VaultBudgetPeriod } from '#features/user-settings/model/vault-payload/types';
import { isRecord } from '#shared/lib/is-record';

export const isStrictBudgetPeriod = (
  value: object,
): value is VaultBudgetPeriod => {
  if (!isRecord(value)) {
    return false;
  }

  if (value.type === 'custom') {
    return (
      typeof value.dateFrom === 'string' &&
      isValidDateString(value.dateFrom) &&
      typeof value.dateTo === 'string' &&
      isValidDateString(value.dateTo) &&
      hasOnlyKeys(value, ['type', 'dateFrom', 'dateTo'])
    );
  }

  return (
    (value.type === 'monthly' || value.type === 'yearly') &&
    hasOnlyKeys(value, ['type'])
  );
};
