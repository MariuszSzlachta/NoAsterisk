import type { DictionarySeedMapping } from '@dictionaries/infrastructure/dictionary-seed-mappings';
import type { DictionarySeedOutcome } from '@dictionaries/infrastructure/process-dictionary-seed-mappings';

export const processDictionarySeedMappings = async (
  mappings: readonly DictionarySeedMapping[],
  processMapping: (
    mapping: DictionarySeedMapping,
  ) => Promise<DictionarySeedOutcome | undefined>,
): Promise<DictionarySeedOutcome> => {
  const [mapping, ...remainingMappings] = mappings;

  if (!mapping) {
    return { inserted: 0, skipped: 0 };
  }

  const currentOutcome = await processMapping(mapping);
  const remainingOutcome = await processDictionarySeedMappings(
    remainingMappings,
    processMapping,
  );

  return {
    inserted: (currentOutcome?.inserted ?? 0) + remainingOutcome.inserted,
    skipped: (currentOutcome?.skipped ?? 0) + remainingOutcome.skipped,
  };
};
