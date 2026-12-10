import { create } from 'zustand';

import type {
  AnonymizationEntry,
  ColumnMapping,
  DomainField,
  ParsedCsvData,
  TransactionRow,
  WizardStep,
} from '#features/csv-import/model/types';
import type { ImportWizardData } from '#features/csv-import/store/useImportWizardStore/import-wizard-data';
import { INITIAL_STATE } from '#features/csv-import/store/useImportWizardStore/initial-state';
import { nextWizardStep } from '#features/csv-import/store/useImportWizardStore/next-wizard-step';
import type { PendingBatchEdit } from '#features/csv-import/store/useImportWizardStore/pending-batch-edit';
import { prevWizardStep } from '#features/csv-import/store/useImportWizardStore/prev-wizard-step';
import { omitProperty } from '#shared/lib/omit-property';

interface ImportWizardState extends ImportWizardData {
  readonly setStep: (step: WizardStep) => void;
  readonly nextStep: () => void;
  readonly prevStep: () => void;

  readonly setFile: (file: File) => void;
  readonly setParsedData: (data: ParsedCsvData) => void;
  readonly setParseError: (error: string) => void;

  readonly setDetectedMapping: (mapping: ColumnMapping) => void;
  readonly updateColumnMapping: (
    column: string,
    field: DomainField | undefined,
  ) => void;
  readonly confirmMapping: (mapping: ColumnMapping) => void;

  readonly setRows: (rows: ReadonlyArray<TransactionRow>) => void;
  readonly updateRow: (
    id: string,
    updates: Partial<Pick<TransactionRow, 'title' | 'category'>>,
  ) => void;
  readonly setAnonymizationEntries: (
    entries: ReadonlyArray<AnonymizationEntry>,
  ) => void;

  readonly setSelectedRowIds: (ids: ReadonlyArray<string>) => void;
  readonly setSubmitting: (submitting: boolean) => void;
  readonly setSubmitError: (error: string | undefined) => void;

  readonly openBatchEditPanel: (pendingEdit: PendingBatchEdit) => void;
  readonly closeBatchEditPanel: () => void;
  readonly applyBatchEdit: () => void;

  readonly reset: () => void;
}

export const useImportWizardStore = create<ImportWizardState>()((set, get) => ({
  ...INITIAL_STATE,

  setStep: (step) => {
    set({ step });
  },
  nextStep: () => {
    set({ step: nextWizardStep(get().step) });
  },
  prevStep: () => {
    set({ step: prevWizardStep(get().step) });
  },

  setFile: (file) => {
    set({
      file,
      parseError: undefined,
      parsedData: undefined,
      rows: [],
      anonymizationEntries: [],
      columnMapping: {},
      detectedMapping: {},
      batchId: undefined,
      isSubmitting: false,
      submitError: undefined,
      selectedRowIds: [],
      batchEditPanel: { isOpen: false, pendingEdit: undefined },
    });
  },
  setParsedData: (data) => {
    set({
      parsedData: data,
      parseError: undefined,
      rows: [],
      anonymizationEntries: [],
    });
  },
  setParseError: (error) => {
    set({ parseError: error, parsedData: undefined });
  },

  setDetectedMapping: (mapping) => {
    set({ detectedMapping: mapping, columnMapping: mapping });
  },
  updateColumnMapping: (column, field) => {
    const currentMapping = get().columnMapping;
    set({
      columnMapping:
        field === undefined
          ? omitProperty(currentMapping, column)
          : { ...currentMapping, [column]: field },
    });
  },
  confirmMapping: (mapping) => {
    set({ columnMapping: mapping });
  },

  setRows: (rows) => {
    set({ rows });
  },
  updateRow: (id, updates) => {
    const currentRows = get().rows;
    if (!currentRows.some((row) => row.id === id)) {
      return;
    }

    // SECURITY: title change invalidates anonymization entry at this index.
    // Caller (anonymization step hook) MUST re-run detection after updating.
    if (updates.title !== undefined && import.meta.env.DEV) {
      console.warn(
        '[ImportWizardStore] Row title changed — anonymization entry at index may be stale',
      );
    }

    set({
      rows: currentRows.map((row) =>
        row.id === id ? { ...row, ...updates } : row,
      ),
    });
  },
  setAnonymizationEntries: (entries) => {
    const currentRows = useImportWizardStore.getState().rows;
    if (
      entries.length > 0 &&
      currentRows.length > 0 &&
      entries.length !== currentRows.length
    ) {
      if (import.meta.env.DEV) {
        console.error(
          `[ImportWizardStore] entries.length (${String(entries.length)}) !== rows.length (${String(currentRows.length)})`,
        );
      }
    }

    set({ anonymizationEntries: entries });
  },

  setSelectedRowIds: (ids) => {
    set({ selectedRowIds: ids });
  },
  setSubmitting: (submitting) => {
    set({ isSubmitting: submitting });
  },
  setSubmitError: (error) => {
    set({ submitError: error });
  },

  openBatchEditPanel: (pendingEdit) => {
    set({ batchEditPanel: { isOpen: true, pendingEdit } });
  },
  closeBatchEditPanel: () => {
    set({ batchEditPanel: { isOpen: false, pendingEdit: undefined } });
  },
  applyBatchEdit: () => {
    const state = get();
    const pending = state.batchEditPanel.pendingEdit;
    if (!pending) {
      return;
    }

    // SECURITY: Batch title edits require re-anonymization by the calling hook.
    if (pending.field === 'title' && import.meta.env.DEV) {
      console.warn(
        '[ImportWizardStore] Batch title edit applied — caller MUST re-run anonymization on affected rows',
      );
    }

    set({
      rows: state.rows.map((row) =>
        pending.similarRowIds.includes(row.id)
          ? { ...row, [pending.field]: pending.newValue }
          : row,
      ),
      batchEditPanel: { isOpen: false, pendingEdit: undefined },
    });
  },

  // Reset — clears all state including raw PII from memory
  reset: () => {
    set(INITIAL_STATE);
  },
}));
