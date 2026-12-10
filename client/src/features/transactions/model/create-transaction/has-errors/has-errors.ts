import type { CreateTransactionErrors } from '#features/transactions/model/create-transaction/types';

export const hasErrors = (errors: CreateTransactionErrors): boolean =>
  Object.values(errors).some((value) => value !== undefined);
