import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

export const ANONYMIZATION_STRATEGIES: readonly string[] = Object.values(
  AnonymizationStrategy,
);
