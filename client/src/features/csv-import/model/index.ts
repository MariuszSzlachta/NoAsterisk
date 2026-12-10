// CSV Import Model — Public API
// Re-exports from all sub-modules for unified access.

// Parsing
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
export type { DecodeWarning } from '#features/csv-import/model/parsing/types/decode-warning';
export { detectSeparator } from '#features/csv-import/model/parsing/separator-detector/detect-separator';
export { detectDataBoundaries } from '#features/csv-import/model/parsing/data-boundary-detector/detect-data-boundaries';

// Column Mapping
export { autoDetectMapping } from '#features/csv-import/model/column-mapping/auto-detect';
export { normalizeHeader } from '#features/csv-import/model/column-mapping/normalize-header';
export { isDomainField } from '#features/csv-import/model/column-mapping/validators/is-domain-field';
export { hasRequiredFields } from '#features/csv-import/model/column-mapping/validators/has-required-fields';
export { MERGEABLE_FIELDS } from '#features/csv-import/model/column-mapping/mergeable-fields';
export { createHeuristicRegistry } from '#features/csv-import/model/column-mapping/heuristics/create-heuristic-registry';
export { defaultHeuristicRegistry } from '#features/csv-import/model/column-mapping/heuristics/default-heuristic-registry';
export { createBankProfileRegistry } from '#features/csv-import/model/column-mapping/bank-profiles/create-bank-profile-registry';
export { defaultBankProfileRegistry } from '#features/csv-import/model/column-mapping/bank-profiles/default-bank-profile-registry';
export { detectBankFromHeaders } from '#features/csv-import/model/column-mapping/bank-profiles/detect-bank-from-headers';

// Transformation
export { transformRows } from '#features/csv-import/model/transformation/row-transformer';
export { detectDuplicatesInBatch } from '#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-in-batch';
export { detectDuplicatesAgainstExisting } from '#features/csv-import/model/transformation/duplicate-detector/detect-duplicates-against-existing';
export { findSimilarRows } from '#features/csv-import/model/transformation/find-similar-rows';

// Local persistence
export { categorizeImportedTransactions } from '#features/csv-import/model/persistence/categorize-imported-transactions';
export { isImportableRow } from '#features/csv-import/model/persistence/is-importable-row';
export { mapImportRowToStoredTransaction } from '#features/csv-import/model/persistence/map-import-row-to-stored-transaction';
export { selectAcceptedImportRows } from '#features/csv-import/model/persistence/select-accepted-import-rows';

// Anonymization
export { anonymizeTitle } from '#features/csv-import/model/anonymization/pipeline/anonymize-title';
export { processRows } from '#features/csv-import/model/anonymization/pipeline/process-rows';
export { buildFromStubs } from '#features/csv-import/model/anonymization/dictionaries/build-from-stubs';
export { createDictionaryProvider } from '#features/csv-import/model/anonymization/dictionaries/dictionary-provider-factory';
export { devDictionaryProvider } from '#features/csv-import/model/anonymization/dictionaries/dev-provider';

// Types (re-export from barrel)
export type {
  CsvRow,
  ParsedCsvData,
  DateFormat,
  AmountLocale,
  ParserConfig,
  ReassemblyStrategyType,
  ReassemblyConfig,
  ReassemblyStrategy,
  DomainField,
  ColumnMapping,
  MappingProfile,
  BankProfile,
  RowStatus,
  TransactionRow,
  WizardStep,
  ImportStats,
  UserCorrection,
  PiiType,
  DetectionSpan,
  PiiDetector,
  DictionaryType,
  DictionarySet,
  DictionaryProvider,
  AnonymizationStatus,
  AnonymizationEntry,
  ImportProgress,
} from './types';
