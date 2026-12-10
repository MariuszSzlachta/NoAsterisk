import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';
import { isStrictBudgetPeriod } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-budget-period';
import { isValidDateString } from '#features/user-settings/model/vault-payload/is-vault-payload/is-valid-date-string';
import type { VaultBudgetRecord } from '#features/user-settings/model/vault-payload/types';
import { isRecord } from '#shared/lib/is-record';
import { isStringArray } from '#shared/lib/is-string-array';
import { recordGuards } from '#shared/lib/record-guards';

export const isStrictBudget = (value: object): value is VaultBudgetRecord =>
  isRecord(value) &&
  recordGuards.hasString(value, 'id') &&
  recordGuards.hasString(value, 'workspaceId') &&
  recordGuards.hasString(value, 'name') &&
  recordGuards.hasString(value, 'color') &&
  recordGuards.hasFiniteNumber(value, 'limitAmount') &&
  recordGuards.hasString(value, 'limitCurrency') &&
  isStringArray(value.categoryIds) &&
  typeof value.createdAt === 'string' &&
  isValidDateString(value.createdAt) &&
  typeof value.isArchived === 'boolean' &&
  ((value.budgetType === 'savings' && value.period === null) ||
    (value.budgetType === 'standard' &&
      isRecord(value.period) &&
      isStrictBudgetPeriod(value.period))) &&
  hasOnlyKeys(value, [
    'id',
    'workspaceId',
    'name',
    'color',
    'limitAmount',
    'limitCurrency',
    'categoryIds',
    'createdAt',
    'isArchived',
    'budgetType',
    'period',
  ]);
