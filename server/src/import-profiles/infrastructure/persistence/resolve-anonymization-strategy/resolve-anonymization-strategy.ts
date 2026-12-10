import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { ANONYMIZATION_STRATEGIES } from '@import-profiles/infrastructure/persistence/anonymization-strategies';

export const resolveAnonymizationStrategy = (
  value: string,
): AnonymizationStrategy => {
  const strategyIndex = ANONYMIZATION_STRATEGIES.indexOf(value);
  if (strategyIndex === -1) {
    throw new Error('Corrupted DB data: invalid import profile strategy');
  }

  const strategy = Object.values(AnonymizationStrategy)[strategyIndex];
  if (!strategy) {
    throw new Error('Corrupted DB data: invalid import profile strategy');
  }

  return strategy;
};
