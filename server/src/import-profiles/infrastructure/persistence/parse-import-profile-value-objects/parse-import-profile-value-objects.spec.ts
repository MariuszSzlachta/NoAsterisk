import { parseImportProfileValueObjects } from '@import-profiles/infrastructure/persistence/parse-import-profile-value-objects';
import { validImportProfilePersistenceValues as validValues } from '@import-profiles/infrastructure/persistence/valid-import-profile-persistence-values';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

describe('parseImportProfileValueObjects', () => {
  it('reconstructs validated domain value objects', () => {
    const result = parseImportProfileValueObjects(
      validValues.columnMappings,
      validValues.parserConfig,
      validValues.anonymizationConfig,
    );

    expect(result.columnMappings[0]?.targetField).toBe('date');
    expect(result.parserConfig.delimiter).toBe(',');
    expect(result.anonymizationConfig.strategy).toBe(
      AnonymizationStrategy.Hash,
    );
  });

  it('rejects malformed persisted configuration', () => {
    expect(() =>
      parseImportProfileValueObjects(
        null,
        validValues.parserConfig,
        validValues.anonymizationConfig,
      ),
    ).toThrow('Corrupted DB data: invalid import profile configuration');
  });

  it('rejects unknown persisted strategies', () => {
    expect(() =>
      parseImportProfileValueObjects(
        validValues.columnMappings,
        validValues.parserConfig,
        { ...validValues.anonymizationConfig, strategy: 'Unknown' },
      ),
    ).toThrow('Corrupted DB data: invalid import profile strategy');
  });
});
