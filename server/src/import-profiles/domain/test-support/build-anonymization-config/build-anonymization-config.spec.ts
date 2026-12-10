import { buildAnonymizationConfig } from '@import-profiles/domain/test-support/build-anonymization-config';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

describe('buildAnonymizationConfig', () => {
  it('creates an anonymization config with deterministic defaults', () => {
    const config = buildAnonymizationConfig();

    expect(config.fieldsToAnonymize).toEqual(['title']);
    expect(config.strategy).toBe(AnonymizationStrategy.Hash);
  });
});
