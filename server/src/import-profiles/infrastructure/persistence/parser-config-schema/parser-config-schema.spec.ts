import { parserConfigSchema } from '@import-profiles/infrastructure/persistence/parser-config-schema';

describe('parserConfigSchema', () => {
  it('accepts parser options with their declared types', () => {
    expect(
      parserConfigSchema.safeParse({
        delimiter: ',',
        hasHeader: true,
        dateFormat: 'YYYY-MM-DD',
        encoding: 'utf-8',
      }).success,
    ).toBe(true);
  });

  it('rejects a non-string delimiter', () => {
    expect(
      parserConfigSchema.safeParse({
        delimiter: 5,
        hasHeader: true,
        dateFormat: 'YYYY-MM-DD',
        encoding: 'utf-8',
      }).success,
    ).toBe(false);
  });
});
