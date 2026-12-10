import { DEFAULT_CURRENCY } from '#model/transaction/map-form-values-to-stored/default-currency';
import { MANUAL_BATCH_ID } from '#model/transaction/map-form-values-to-stored/manual-batch-id';
import type {
  CreateTransactionFormValues,
  StoredTransaction,
} from '#model/transaction/types';

export const mapFormValuesToStored = (
  values: CreateTransactionFormValues,
): StoredTransaction => ({
  id: crypto.randomUUID(),
  date: values.date,
  description: values.title.trim(),
  amount:
    values.type === 'expense'
      ? -Math.abs(Number(values.amount))
      : Math.abs(Number(values.amount)),
  currency: DEFAULT_CURRENCY,
  categoryId: values.categoryId || undefined,
  contentHash: crypto.randomUUID(),
  batchId: MANUAL_BATCH_ID,
  importedAt: new Date().toISOString(),
});
