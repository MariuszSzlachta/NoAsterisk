import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

export const anonymizationConfigRaw = {
  fieldsToAnonymize: ['title'],
  strategy: AnonymizationStrategy.Hash,
};
