import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { STRATEGY_TO_DTO } from '@import-profiles/application/mappers/strategy.mapper/to-dto';

describe('STRATEGY_TO_DTO', () => {
  it('maps every domain strategy to its DTO strategy', () => {
    expect(STRATEGY_TO_DTO).toEqual({
      [AnonymizationStrategy.Hash]: 'Hash',
      [AnonymizationStrategy.Mask]: 'Mask',
      [AnonymizationStrategy.Remove]: 'Remove',
    });
  });
});
