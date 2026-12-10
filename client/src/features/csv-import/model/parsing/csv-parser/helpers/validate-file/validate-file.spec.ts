import { describe, expect, it } from 'vitest';

import { CsvParseError } from '#features/csv-import/errors/csv-parse-error';
import { validateFile } from '#features/csv-import/model/parsing/csv-parser/helpers/validate-file';

describe('validateFile', () => {
  it('accepts a non-empty CSV file', () => {
    expect(() => {
      validateFile(new File(['synthetic'], 'sample.csv'));
    }).not.toThrow();
  });

  it('rejects unsupported extensions with the parser error contract', () => {
    expect(() => {
      validateFile(new File(['synthetic'], 'sample.txt'));
    }).toThrow(
      new CsvParseError('Only .csv files are supported', 'INVALID_EXTENSION'),
    );
  });

  it('rejects empty CSV files', () => {
    expect(() => {
      validateFile(new File([], 'empty.csv'));
    }).toThrow(new CsvParseError('File is empty', 'EMPTY_FILE'));
  });
});
