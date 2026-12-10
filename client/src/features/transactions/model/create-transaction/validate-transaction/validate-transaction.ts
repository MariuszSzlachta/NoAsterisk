import type {
  CreateTransactionCandidate,
  CreateTransactionErrors,
} from '#features/transactions/model/create-transaction/types';
import { validateAmount } from '#features/transactions/model/create-transaction/validate-transaction/validate-amount';
import { validateDate } from '#features/transactions/model/create-transaction/validate-transaction/validate-date';
import { validateTitle } from '#features/transactions/model/create-transaction/validate-transaction/validate-title';
import { validateType } from '#features/transactions/model/create-transaction/validate-transaction/validate-type';

/**
 * Validates form values for creating a manual transaction.
 * categoryId is intentionally not validated — it is optional and when provided,
 * is selected from a fixed list (STUB_CATEGORIES), so invalid values are
 * impossible through the UI.
 */
export const validateCreateTransaction = (
  values: CreateTransactionCandidate,
): CreateTransactionErrors => ({
  title: validateTitle(values.title),
  amount: validateAmount(values.amount),
  date: validateDate(values.date),
  type: validateType(values.type),
});
