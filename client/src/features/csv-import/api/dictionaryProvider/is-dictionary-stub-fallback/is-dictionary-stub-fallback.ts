import { dictionaryProvider } from '#features/csv-import/api/dictionaryProvider/dictionaryProvider';

/** Check if the last load used stub fallback (reduced coverage). */
export const isDictionaryStubFallback = (): boolean =>
  dictionaryProvider.isStubFallback();
