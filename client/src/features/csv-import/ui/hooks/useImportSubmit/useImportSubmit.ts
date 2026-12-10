import { useState } from 'react';
import type { RuleRecord } from '#model/rules';
import type { StoredTransaction } from '#model/transaction';

import {
  prepareImportedTransactions,
  saveImportedBatch,
} from '#features/csv-import/api/persistence';
import { IMPORT_HISTORY_UNKNOWN_FILENAME } from '#features/csv-import/api/persistence/save-import-history-record/constants/unknown-file-name';
import {
  categorizeImportedTransactions,
  IMPORT_PROGRESS_STATUS,
  INITIAL_IMPORT_PROGRESS,
  selectAcceptedImportRows,
} from '#features/csv-import/model/persistence';
import type { ImportProgress } from '#features/csv-import/model/types';
import { useImportHistoryStore } from '#features/csv-import/store/useImportHistoryStore';
import { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';
import { LOCAL_IMPORT_FAILED } from '#features/csv-import/ui/hooks/useImportSubmit/constants/local-import-failed';

interface UseImportSubmitResult {
  readonly progress: ImportProgress;
  readonly handleSubmit: () => Promise<void>;
  readonly handleSubmitFromButton: () => void;
  readonly canSubmit: boolean;
  readonly importableCount: number;
}

export const useImportSubmit = (
  rules: ReadonlyArray<RuleRecord>,
  addTransactions: (transactions: ReadonlyArray<StoredTransaction>) => void,
): UseImportSubmitResult => {
  const rows = useImportWizardStore((state) => state.rows);
  const entries = useImportWizardStore((state) => state.anonymizationEntries);
  const batchId = useImportWizardStore((state) => state.batchId);
  const isWizardSubmitting = useImportWizardStore(
    (state) => state.isSubmitting,
  );
  const setSubmitting = useImportWizardStore((state) => state.setSubmitting);
  const setSubmitError = useImportWizardStore((state) => state.setSubmitError);
  const [progress, setProgress] = useState<ImportProgress>(
    INITIAL_IMPORT_PROGRESS,
  );

  const acceptedRows = selectAcceptedImportRows(rows, entries);
  const importableCount = acceptedRows.length;
  const canSubmit =
    importableCount > 0 &&
    !isWizardSubmitting &&
    progress.status !== IMPORT_PROGRESS_STATUS.completed;

  const handleSubmit = async (): Promise<void> => {
    if (!canSubmit || useImportWizardStore.getState().isSubmitting) {
      return;
    }

    setSubmitting(true);
    setSubmitError(undefined);
    setProgress({
      ...INITIAL_IMPORT_PROGRESS,
      totalRows: importableCount,
      status: IMPORT_PROGRESS_STATUS.submitting,
    });

    const stableBatchId = batchId ?? crypto.randomUUID();
    if (batchId === undefined) {
      useImportWizardStore.setState({ batchId: stableBatchId });
    }

    const completedAt = new Date().toISOString();

    try {
      const prepared = await prepareImportedTransactions(
        rows,
        entries,
        stableBatchId,
        completedAt,
      );
      const categorized = categorizeImportedTransactions(
        prepared.records,
        rules,
      );
      const result = await saveImportedBatch(categorized, {
        batchId: stableBatchId,
        fileName:
          useImportWizardStore.getState().file?.name ??
          IMPORT_HISTORY_UNKNOWN_FILENAME,
        completedAt,
        rejectedCount: prepared.rejectedRows.length,
      });
      const historyRecord = result.historyRecord;

      addTransactions(result.written);
      useImportHistoryStore.getState().addRecord(historyRecord);
      setProgress({
        totalRows: importableCount,
        savedRows: result.written.length,
        duplicatesSkipped: result.duplicatesSkipped,
        rejectedRows: prepared.rejectedRows,
        errors: [],
        status: IMPORT_PROGRESS_STATUS.completed,
      });
      useImportWizardStore.getState().reset();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : LOCAL_IMPORT_FAILED;
      setSubmitError(message);
      setProgress((current) => ({
        ...current,
        errors: [message],
        status: IMPORT_PROGRESS_STATUS.failed,
      }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitFromButton = (): void => {
    void handleSubmit();
  };

  return {
    progress,
    handleSubmit,
    handleSubmitFromButton,
    canSubmit,
    importableCount,
  };
};
