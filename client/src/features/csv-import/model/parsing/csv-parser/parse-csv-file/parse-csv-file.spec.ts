import { describe, expect, it } from 'vitest';

import { parseCsvFile } from '#features/csv-import/model/parsing/csv-parser/parse-csv-file';

describe('parseCsvFile', () => {
  it('creates positional headers for a headerless CSV', async () => {
    const file = new File(
      ['2025-01-02;Shop one;-10;90\n2025-01-03;Shop two;-5;85'],
      'synthetic.csv',
      { type: 'text/csv' },
    );

    const result = await parseCsvFile(file);

    expect(result.headers).toEqual([
      'Column 1',
      'Column 2',
      'Column 3',
      'Column 4',
    ]);
    expect(result.rowCount).toBe(2);
    expect(result.fileName).toBe('synthetic.csv');
  });
});
