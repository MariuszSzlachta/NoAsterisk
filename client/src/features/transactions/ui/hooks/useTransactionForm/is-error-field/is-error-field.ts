import type {
  CreateTransactionErrors,
  CreateTransactionFormValues,
} from '#features/transactions/model/create-transaction/types';

export const isErrorField = (
  field: keyof CreateTransactionFormValues,
): field is keyof CreateTransactionErrors => field !== 'categoryId';
