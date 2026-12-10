import { act, renderHook } from '@testing-library/react';
import type { StoredTransaction } from '#model/transaction';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStore } from 'zustand/vanilla';

import { deleteImportHistoryBatch } from '#features/csv-import/api/persistence';
import type { ImportHistoryRecord } from '#features/csv-import/model/history/types';
import { useImportHistoryStore } from '#features/csv-import/store/useImportHistoryStore';
import { useImportHistory } from '#features/csv-import/ui/hooks/useImportHistory';

const deleteImportHistoryBatchMock = vi.hoisted(() =>
  vi.fn<typeof deleteImportHistoryBatch>(),
);

vi.mock('#features/csv-import/api/persistence', () => ({
  deleteImportHistoryBatch: (
    ...args: Parameters<typeof deleteImportHistoryBatch>
  ) => deleteImportHistoryBatchMock(...args),
}));

const RECORD: ImportHistoryRecord = {
  batchId: 'batch-1',
  fileName: 'statement.csv',
  completedAt: '2026-09-08T10:00:00.000Z',
  acceptedCount: 1,
  duplicateCount: 0,
  rejectedCount: 0,
};

interface TransactionTestState {
  readonly transactions: ReadonlyArray<StoredTransaction>;
  readonly removeTransactionsByBatchId: (batchId: string) => void;
}

const useTransactionsStore = createStore<TransactionTestState>()((set) => ({
  transactions: [],
  removeTransactionsByBatchId: (batchId) => {
    set((state) => ({
      transactions: state.transactions.filter(
        (transaction) => transaction.batchId !== batchId,
      ),
    }));
  },
}));

describe('useImportHistory', () => {
  const removeTransactionsByBatchId = (batchId: string): void => {
    useTransactionsStore.getState().removeTransactionsByBatchId(batchId);
  };

  afterEach(() => {
    vi.clearAllMocks();
    useImportHistoryStore.setState({ history: [] });
    useTransactionsStore.setState({ transactions: [] });
  });

  it('requires confirmation before deleting a batch', () => {
    useImportHistoryStore.setState({ history: [RECORD] });
    const { result } = renderHook(() =>
      useImportHistory(removeTransactionsByBatchId),
    );

    act(() => {
      result.current.requestDelete(RECORD);
    });
    expect(result.current.pendingDelete).toEqual(RECORD);

    act(() => {
      result.current.cancelDelete();
    });

    expect(result.current.pendingDelete).toBeUndefined();
    expect(deleteImportHistoryBatchMock).not.toHaveBeenCalled();
  });

  it('deletes the selected batch and linked in-memory transactions after confirmation', async () => {
    useImportHistoryStore.setState({ history: [RECORD] });
    useTransactionsStore.setState({
      transactions: [
        {
          id: 'selected',
          date: '2026-09-01',
          description: 'Selected',
          amount: -10,
          currency: 'PLN',
          contentHash: 'a'.repeat(64),
          batchId: 'batch-1',
          importedAt: '2026-09-08T10:00:00.000Z',
        },
        {
          id: 'manual',
          date: '2026-09-01',
          description: 'Manual',
          amount: -10,
          currency: 'PLN',
          contentHash: 'b'.repeat(64),
          batchId: 'manual',
          importedAt: '2026-09-08T10:00:00.000Z',
        },
      ],
    });
    deleteImportHistoryBatchMock.mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      useImportHistory(removeTransactionsByBatchId),
    );

    act(() => {
      result.current.requestDelete(RECORD);
    });
    expect(result.current.pendingDelete).toEqual(RECORD);

    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(deleteImportHistoryBatchMock).toHaveBeenCalledWith('batch-1');
    expect(useImportHistoryStore.getState().history).toEqual([]);
    expect(
      useTransactionsStore.getState().transactions.map((record) => record.id),
    ).toEqual(['manual']);
  });
});
