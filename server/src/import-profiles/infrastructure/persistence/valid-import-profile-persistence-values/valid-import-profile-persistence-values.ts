import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

export const validImportProfilePersistenceValues = {
  columnMappings: [
    { sourceColumn: 'Date', targetField: 'date', isRequired: true },
  ],
  parserConfig: {
    delimiter: ',',
    hasHeader: true,
    dateFormat: 'YYYY-MM-DD',
    encoding: 'utf-8',
  },
  anonymizationConfig: {
    fieldsToAnonymize: ['title'],
    strategy: AnonymizationStrategy.Hash,
  },
};
