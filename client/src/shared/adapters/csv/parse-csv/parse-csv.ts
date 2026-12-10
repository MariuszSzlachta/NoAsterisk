import Papa from 'papaparse';

import type {
  CsvParseOptions,
  CsvParseResult,
} from '#shared/adapters/csv/parse-csv/types';

export const parseCsv = <TRow>(
  text: string,
  options: CsvParseOptions,
): CsvParseResult<TRow> => {
  const result = Papa.parse<TRow>(text, {
    header: options.header,
    delimiter: options.delimiter,
    skipEmptyLines: options.skipEmptyLines,
  });

  return {
    data: result.data,
    meta: { fields: result.meta.fields },
    errors: result.errors.map((error) => ({
      type: error.type,
      row: error.row,
    })),
  };
};
