import { isBudgetRecord } from '#features/budgets/model/is-budget-record';
import type { BudgetRecord } from '#features/budgets/model/types/budget-record';
import { encryptedPersistence } from '#shared/adapters/persistence/session';

export const budgetRepository = encryptedPersistence.repository<BudgetRecord>(
  'budgets',
  isBudgetRecord,
  (record) => record.id,
);
