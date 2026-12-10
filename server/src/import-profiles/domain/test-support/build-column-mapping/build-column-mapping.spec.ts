import { buildColumnMapping } from '@import-profiles/domain/test-support/build-column-mapping';

describe('buildColumnMapping', () => {
  it('creates a mapping with deterministic defaults and overrides', () => {
    const mapping = buildColumnMapping({ sourceColumn: 'Amount' });

    expect(mapping.sourceColumn).toBe('Amount');
    expect(mapping.targetField).toBe('date');
    expect(mapping.isRequired).toBe(true);
  });
});
