import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ImportHistoryPage } from '#pages/ImportHistoryPage';

interface TransactionActions {
  readonly removeTransactionsByBatchId: (batchId: string) => void;
}

interface CsvImportHistoryPageProps {
  readonly removeTransactionsByBatchId: (batchId: string) => void;
}

const mocks = vi.hoisted(() => ({
  removeTransactionsByBatchId: vi.fn<(batchId: string) => void>(),
  csvImportHistoryPage: vi.fn<
    (props: CsvImportHistoryPageProps) => React.JSX.Element
  >(() => <div />),
}));

vi.mock('#features/transactions', () => ({
  useTransactionsStore: <TSelected,>(
    select: (state: TransactionActions) => TSelected,
  ): TSelected =>
    select({
      removeTransactionsByBatchId: mocks.removeTransactionsByBatchId,
    }),
}));

vi.mock('#features/csv-import', () => ({
  ImportHistoryPage: mocks.csvImportHistoryPage,
}));

describe('ImportHistoryPage', () => {
  it('passes transaction cleanup through the csv import feature API', () => {
    render(<ImportHistoryPage />);

    expect(mocks.csvImportHistoryPage).toHaveBeenCalledWith({
      removeTransactionsByBatchId: mocks.removeTransactionsByBatchId,
    });
  });
});
