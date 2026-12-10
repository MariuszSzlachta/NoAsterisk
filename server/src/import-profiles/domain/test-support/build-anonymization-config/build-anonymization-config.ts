import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';

export const buildAnonymizationConfig = (): AnonymizationConfig =>
  new AnonymizationConfig(['title'], AnonymizationStrategy.Hash);
