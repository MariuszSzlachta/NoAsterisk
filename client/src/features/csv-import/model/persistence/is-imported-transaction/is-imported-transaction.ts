import { isStoredTransaction } from '#model/transaction/is-stored-transaction';
import type { StoredTransaction } from '#model/transaction/types';

import { IMPORTED_TRANSACTION_FIELDS } from '#features/csv-import/model/persistence/is-imported-transaction/constants/imported-transaction-fields';
import { isSha256Hex } from '#shared/adapters/persistence/crypto';

/** Guards the import write boundary against malformed records and raw CSV fields. */
export const isImportedTransaction = <TValue>(
  value: TValue,
): value is TValue & StoredTransaction => {
  if (
    typeof value !== 'object' ||
    value === null ||
    !isStoredTransaction(value)
  ) {
    return false;
  }

  return (
    Object.keys(value).every((key) =>
      IMPORTED_TRANSACTION_FIELDS.includes(key),
    ) &&
    value.id.trim().length > 0 &&
    value.date.trim().length > 0 &&
    value.description.trim().length > 0 &&
    value.currency.trim().length > 0 &&
    value.batchId.trim().length > 0 &&
    value.importedAt.trim().length > 0 &&
    (value.categoryId === undefined || value.categoryId.trim().length > 0) &&
    isSha256Hex(value.contentHash)
  );
};
