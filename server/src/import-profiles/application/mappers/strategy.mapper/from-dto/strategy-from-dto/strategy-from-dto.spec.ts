import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { STRATEGY_FROM_DTO } from '@import-profiles/application/mappers/strategy.mapper/from-dto';

describe('STRATEGY_FROM_DTO', () => {
  it('maps every DTO strategy to its domain strategy', () => {
    expect(STRATEGY_FROM_DTO).toEqual({
      Hash: AnonymizationStrategy.Hash,
      Mask: AnonymizationStrategy.Mask,
      Remove: AnonymizationStrategy.Remove,
    });
  });
});
