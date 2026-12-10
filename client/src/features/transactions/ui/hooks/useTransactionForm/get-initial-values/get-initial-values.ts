import type { CreateTransactionFormValues } from '#features/transactions/model/create-transaction/types';

export const getInitialValues = (): CreateTransactionFormValues => ({
  title: '',
  amount: '',
  date: new Date().toISOString().slice(0, 10),
  type: 'expense',
  categoryId: '',
});
