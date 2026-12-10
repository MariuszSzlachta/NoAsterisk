// CSV Import — Public API
// Only these exports are available to pages and other features.

// Model — parsers & transformers
export { parseCsvFile } from '#features/csv-import/model/parsing/csv-parser/parse-csv-file';
export { CsvParseError } from '#features/csv-import/model/parsing/csv-parser/helpers/csv-parse-error';
export { detectDateFormat } from '#features/csv-import/model/parsing/date-parser/detect-date-format';
export { parseDate } from '#features/csv-import/model/parsing/date-parser/parse-date';
export { parseDateFlexible } from '#features/csv-import/model/parsing/date-parser/parse-date-flexible';
export { detectAmountLocale } from '#features/csv-import/model/parsing/amount-parser/detect-amount-locale';
export { parseAmount } from '#features/csv-import/model/parsing/amount-parser/parse-amount';
export { detectEncoding } from '#features/csv-import/model/parsing/encoding-detector/detect-encoding';
export { decodeBuffer } from '#features/csv-import/model/parsing/encoding-detector/decode-buffer';
export { decodeBufferWithWarning } from '#features/csv-import/model/parsing/encoding-detector/decode-buffer-with-warning';
export { countReplacementChars } from '#features/csv-import/model/parsing/encoding-detector/helpers/count-replacement-chars';
export { autoDetectMapping } from '#features/csv-import/model/column-mapping/auto-detect';
export { normalizeHeader } from '#features/csv-import/model/column-mapping/normalize-header';
export { isDomainField } from '#features/csv-import/model/column-mapping/validators/is-domain-field';
export { hasRequiredFields } from '#features/csv-import/model/column-mapping/validators/has-required-fields';
export { transformRows } from '#features/csv-import/model/transformation/row-transformer';
export { findSimilarRows } from '#features/csv-import/model/transformation/find-similar-rows';
export { detectDuplicatesInBatch } from '#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-in-batch';
export { detectDuplicatesAgainstExisting } from '#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-against-existing';
export { categorizeImportedTransactions } from '#features/csv-import/model/persistence/categorize-imported-transactions';
export { mapImportRowToStoredTransaction } from '#features/csv-import/model/persistence/map-import-row-to-stored-transaction';
export { isImportHistoryRecord } from '#features/csv-import/model/history/is-import-history-record';
export { selectAcceptedImportRows } from '#features/csv-import/model/persistence/select-accepted-import-rows';
export { anonymizeTitle } from '#features/csv-import/model/anonymization/pipeline/anonymize-title';
export { processRows } from '#features/csv-import/model/anonymization/pipeline/process-rows';
export { buildFromStubs } from '#features/csv-import/model/anonymization/dictionaries/build-from-stubs';
export { createDictionaryProvider } from '#features/csv-import/model/anonymization/dictionaries/dictionary-provider-factory';
export { devDictionaryProvider } from '#features/csv-import/model/anonymization/dictionaries/dev-provider';
export { detectBankFromHeaders } from '#features/csv-import/model/column-mapping/bank-profiles/detect-bank-from-headers';

// Local persistence integration
export {
  computeImportContentHash,
  deleteImportHistoryBatch,
  prepareImportedTransactions,
  saveImportedTransactions,
  saveImportedBatch,
  saveImportHistoryRecord,
} from '#features/csv-import/api/persistence';
export type {
  SaveImportedBatchInput,
  SaveImportedBatchResult,
} from '#features/csv-import/api/persistence';

// Store
export { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';
export { useImportHistoryStore } from '#features/csv-import/store/useImportHistoryStore';

// API
export { dictionaryProvider } from '#features/csv-import/api/dictionaryProvider';

// UI — Components
export { ColumnMappingStep } from '#features/csv-import/ui/ColumnMappingStep';
export { ImportPreviewGrid } from '#features/csv-import/ui/ImportPreviewGrid';
export { BatchEditPanel } from '#features/csv-import/ui/BatchEditPanel';
export { ImportConfirmStep } from '#features/csv-import/ui/ImportConfirmStep';
export { UploadStepCard } from '#features/csv-import/ui/UploadStepCard';
export { AnonymizationStep } from '#features/csv-import/ui/AnonymizationStep';

// UI — Hooks
export { useImportWizard } from '#features/csv-import/ui/hooks/useImportWizard';
export { useAnonymizationStep } from '#features/csv-import/ui/hooks/useAnonymizationStep';
export { useBatchEditPanel } from '#features/csv-import/ui/hooks/useBatchEditPanel';
export { useImportSubmit } from '#features/csv-import/ui/hooks/useImportSubmit';
export { useImportHistory } from '#features/csv-import/ui/hooks/useImportHistory';
export { ImportHistoryDeleteDialog } from '#features/csv-import/ui/ImportHistoryDeleteDialog';
export { ImportHistoryPage } from '#features/csv-import/ui/ImportHistoryPage';

// Types
export type {
  ParsedCsvData,
  CsvRow,
  ColumnMapping,
  DomainField,
  TransactionRow,
  AnonymizationEntry,
  DetectionSpan,
  DictionarySet,
  DictionaryProvider,
  WizardStep,
  ImportStats,
  MappingProfile,
  BankProfile,
  UserCorrection,
  ImportProgress,
  ImportHistoryRecord,
} from '#features/csv-import/model/types';

export type { DecodeWarning } from '#features/csv-import/model/parsing/types/decode-warning';
