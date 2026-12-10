import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { ANONYMIZATION_STRATEGIES } from '@import-profiles/infrastructure/persistence/anonymization-strategies';

describe('ANONYMIZATION_STRATEGIES', () => {
  it('lists every persisted strategy value in enum order', () => {
    expect(ANONYMIZATION_STRATEGIES).toEqual(
      Object.values(AnonymizationStrategy),
    );
  });
});
