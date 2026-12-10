import { buildFromStubs } from '#features/csv-import/model/anonymization/dictionaries/build-from-stubs';
import { DEFAULT_STUB_FALLBACK } from '#features/csv-import/model/anonymization/dictionaries/dictionary-provider-factory/constants/default-stub-fallback';
import type { DictionaryProvider } from '#features/csv-import/model/anonymization/types/dictionary-provider';
import type { DictionarySet } from '#features/csv-import/model/anonymization/types/dictionary-set';

export const createDictionaryProvider = (
  loader: () => Promise<DictionarySet> = () =>
    Promise.resolve(buildFromStubs()),
  options: {
    readonly isStub?: boolean;
    readonly isStubFallback?: () => boolean;
  } = {},
): DictionaryProvider & { readonly resetCache: () => void } => {
  const cache = new Map<'cache', DictionarySet>();
  const inflight = new Map<'inflight', Promise<DictionarySet>>();
  const stubFallback = options.isStub ?? DEFAULT_STUB_FALLBACK;

  return {
    loadAll: (): Promise<DictionarySet> => {
      const cached = cache.get('cache');
      if (cached) {
        return Promise.resolve(cached);
      }

      const currentInflight = inflight.get('inflight');
      if (!currentInflight) {
        const pending = loader()
          .then((result) => {
            cache.set('cache', result);
            return result;
          })
          .finally(() => {
            if (inflight.get('inflight') === pending) {
              inflight.delete('inflight');
            }
          });

        inflight.set('inflight', pending);
        return pending;
      }

      return currentInflight;
    },
    isLoaded: (): boolean => cache.has('cache'),
    isStubFallback: (): boolean => options.isStubFallback?.() ?? stubFallback,
    resetCache: (): void => {
      cache.clear();
      inflight.clear();
    },
  };
};
