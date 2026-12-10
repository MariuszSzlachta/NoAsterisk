import { fetchDictionaries } from '#features/csv-import/api/fetchDictionaries';
import { buildFromStubs } from '#features/csv-import/model/anonymization/dictionaries/build-from-stubs';
import { createDictionaryProvider } from '#features/csv-import/model/anonymization/dictionaries/dictionary-provider-factory';
import type { DictionarySet } from '#features/csv-import/model/anonymization/types/dictionary-set';

/** Creates an API-backed provider with isolated status for its stub fallback. */
export const createDictionaryProviderWithFallback = (): ReturnType<
  typeof createDictionaryProvider
> => {
  // This status is state owned by this provider instance, not shared globally.
  let usedStubFallback = false;

  return createDictionaryProvider(
    async (): Promise<DictionarySet> => {
      try {
        const result = await fetchDictionaries();
        usedStubFallback = false;
        return result;
      } catch {
        console.warn(
          '[Dictionaries] Backend unavailable, using bundled stubs — reduced PII coverage',
        );
        usedStubFallback = true;
        return buildFromStubs();
      }
    },
    {
      isStub: false,
      isStubFallback: () => usedStubFallback,
    },
  );
};
