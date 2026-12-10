import { createDictionaryProviderWithFallback } from '#features/csv-import/api/dictionaryProvider/create-dictionary-provider-with-fallback';

/** Production provider — fetches from API with stub fallback. */
export const dictionaryProvider = createDictionaryProviderWithFallback();
