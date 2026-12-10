import { ImportHistoryPage as CsvImportHistoryPage } from '#features/csv-import';
import { useTransactionsStore } from '#features/transactions';

export const ImportHistoryPage = (): React.JSX.Element => {
  const removeTransactionsByBatchId = useTransactionsStore(
    (state) => state.removeTransactionsByBatchId,
  );

  return (
    <CsvImportHistoryPage
      removeTransactionsByBatchId={removeTransactionsByBatchId}
    />
  );
};
