import { buildParserConfig } from '@import-profiles/domain/test-support/build-parser-config';

describe('buildParserConfig', () => {
  it('creates a parser config with deterministic defaults', () => {
    const config = buildParserConfig();

    expect(config.delimiter).toBe(',');
    expect(config.hasHeader).toBe(true);
    expect(config.dateFormat).toBe('YYYY-MM-DD');
    expect(config.encoding).toBe('utf-8');
  });
});
