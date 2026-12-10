import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import type { AnonymizationStrategyDto } from '@import-profiles/application/mappers/strategy.mapper/types';

export const STRATEGY_TO_DTO: Record<
  AnonymizationStrategy,
  AnonymizationStrategyDto
> = {
  [AnonymizationStrategy.Hash]: 'Hash',
  [AnonymizationStrategy.Mask]: 'Mask',
  [AnonymizationStrategy.Remove]: 'Remove',
};
