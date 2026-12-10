import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import type { AnonymizationStrategyDto } from '@import-profiles/application/mappers/strategy.mapper/types';

export const STRATEGY_FROM_DTO: Record<
  AnonymizationStrategyDto,
  AnonymizationStrategy
> = {
  Hash: AnonymizationStrategy.Hash,
  Mask: AnonymizationStrategy.Mask,
  Remove: AnonymizationStrategy.Remove,
};
