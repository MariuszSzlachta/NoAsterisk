// ═══════════════════════════════════════════════════════════════════
// CSV Import — API: Fetch Dictionaries from Backend
// ═══════════════════════════════════════════════════════════════════

import { dictionaryApiResponseSchema } from '#features/csv-import/api/fetchDictionaries/dictionary-api-response-schema';
import type { DictionarySet } from '#features/csv-import/model/anonymization/types/dictionary-set';
import { apiClient } from '#shared/api';

/**
 * Fetches PII dictionaries from backend API.
 * Backend returns pre-normalized strings (lowercase/uppercase per type).
 * Converts arrays to ReadonlySet for O(1) lookup in anonymization pipeline.
 */
export const fetchDictionaries = async (): Promise<DictionarySet> => {
  const raw = await apiClient.get('/dictionaries');
  const parsed = dictionaryApiResponseSchema.safeParse(raw);
  if (!parsed.success) {
    const invalidField = parsed.error.issues.find(
      (issue) => issue.path.length > 0,
    )?.path[0];
    if (typeof invalidField === 'string') {
      throw new Error(
        `[fetchDictionaries] Invalid response: '${invalidField}' is not an array`,
      );
    }

    throw new Error('[fetchDictionaries] Invalid response: not an object');
  }

  const data = parsed.data;

  return {
    firstNames: new Set(data.firstNames),
    surnames: new Set(data.surnames),
    merchants: new Set(data.merchants),
    cities: new Set(data.cities),
    phrases: new Set(data.phrases),
  };
};
