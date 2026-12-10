import { describe, expect, it } from 'vitest';

import { CsvParseError } from '#features/csv-import/errors/csv-parse-error';

describe('CsvParseError', () => {
  it('keeps the parser code and standard error identity', () => {
    const error = new CsvParseError('Invalid CSV', 'INVALID_CSV');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('CsvParseError');
    expect(error.message).toBe('Invalid CSV');
    expect(error.code).toBe('INVALID_CSV');
  });
});
