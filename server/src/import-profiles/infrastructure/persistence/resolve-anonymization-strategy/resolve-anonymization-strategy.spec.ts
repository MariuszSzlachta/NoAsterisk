import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { resolveAnonymizationStrategy } from '@import-profiles/infrastructure/persistence/resolve-anonymization-strategy';

describe('resolveAnonymizationStrategy', () => {
  it('returns a supported strategy', () => {
    expect(resolveAnonymizationStrategy(AnonymizationStrategy.Hash)).toBe(
      AnonymizationStrategy.Hash,
    );
  });

  it('rejects an unsupported persisted strategy', () => {
    expect(() => resolveAnonymizationStrategy('Unknown')).toThrow(
      'Corrupted DB data: invalid import profile strategy',
    );
  });
});
