import { describe, expect, it } from 'vitest';

import { parseCsv } from '#shared/adapters/csv/parse-csv';

interface CsvRow {
  readonly name: string;
  readonly amount: string;
}

describe('parseCsv', () => {
  it('does parse rows using the requested header and delimiter options', () => {
    const result = parseCsv<CsvRow>('name;amount\nLunch;12', {
      delimiter: ';',
      header: true,
      skipEmptyLines: true,
    });

    expect(result.data).toEqual([{ name: 'Lunch', amount: '12' }]);
    expect(result.meta.fields).toEqual(['name', 'amount']);
    expect(result.errors).toEqual([]);
  });
});
