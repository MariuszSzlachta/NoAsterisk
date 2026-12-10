import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createDictionaryProviderWithFallback } from '#features/csv-import/api/dictionaryProvider/create-dictionary-provider-with-fallback';
import { fetchDictionaries } from '#features/csv-import/api/fetchDictionaries';

vi.mock('#features/csv-import/api/fetchDictionaries', () => ({
  fetchDictionaries: vi.fn<() => Promise<never>>(),
}));

describe('createDictionaryProviderWithFallback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps fallback status isolated to the provider that used stubs', async () => {
    const failedProvider = createDictionaryProviderWithFallback();
    const untouchedProvider = createDictionaryProviderWithFallback();
    vi.mocked(fetchDictionaries).mockRejectedValue(new Error('offline'));
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    await failedProvider.loadAll();

    expect(failedProvider.isStubFallback()).toBe(true);
    expect(untouchedProvider.isStubFallback()).toBe(false);
  });
});
