import { ALLOWED_VAULT_PAYLOAD_KEYS } from '#features/user-settings/model/vault-payload/is-vault-payload/allowed-vault-payload-keys';
import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import { isStrictBudget } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-budget';
import { isStrictCategory } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-category';
import { isStrictImportHistory } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-import-history';
import { isStrictPeriodHistory } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-period-history';
import { isStrictRule } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-rule';
import { isStrictTransaction } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-transaction';
import { isUniqueValidArray } from '#features/user-settings/model/vault-payload/is-vault-payload/is-unique-valid-array';
import { isValidDateString } from '#features/user-settings/model/vault-payload/is-vault-payload/is-valid-date-string';
import type { VaultPayload } from '#features/user-settings/model/vault-payload/types';
import { VAULT_SCHEMA_VERSION } from '#features/user-settings/model/vault-payload/vault-schema-version';
import { isRecord } from '#shared/lib/is-record';

/**
 * This guard accepts an object candidate supplied by parsed JSON or an
 * in-memory vault value. It validates the root shape and every nested record
 * before treating the candidate as a vault payload.
 */
export const isVaultPayload = (value: object): value is VaultPayload => {
  if (
    !isRecord(value) ||
    value.schemaVersion !== VAULT_SCHEMA_VERSION ||
    typeof value.createdAt !== 'string' ||
    !isValidDateString(value.createdAt)
  ) {
    return false;
  }

  if (!hasOnlyKeys(value, ALLOWED_VAULT_PAYLOAD_KEYS)) {
    return false;
  }

  const transactions = value.transactions;
  const rules = value.rules;
  const categories = value.categories;
  const budgets = value.budgets;
  const periodHistory = value.periodHistory;
  const importHistory = value.importHistory;
  if (
    !Array.isArray(transactions) ||
    !transactions.every(isRecord) ||
    !Array.isArray(rules) ||
    !rules.every(isRecord) ||
    !Array.isArray(categories) ||
    !categories.every(isRecord) ||
    !Array.isArray(budgets) ||
    !budgets.every(isRecord) ||
    !Array.isArray(periodHistory) ||
    !periodHistory.every(isRecord) ||
    !Array.isArray(importHistory) ||
    !importHistory.every(isRecord)
  ) {
    return false;
  }

  return (
    isUniqueValidArray(transactions, isStrictTransaction, (item) => item.id) &&
    isUniqueValidArray(rules, isStrictRule, (item) => item.id) &&
    isUniqueValidArray(categories, isStrictCategory, (item) => item.id) &&
    isUniqueValidArray(budgets, isStrictBudget, (item) => item.id) &&
    isUniqueValidArray(
      periodHistory,
      isStrictPeriodHistory,
      (item) => item.id,
    ) &&
    isUniqueValidArray(
      importHistory,
      isStrictImportHistory,
      (item) => item.batchId,
    )
  );
};
