import { afterEach, describe, expect, it } from 'vitest';

import { devDictionaryProvider } from '#features/csv-import/model/anonymization/dictionaries/dev-provider';

afterEach(() => {
  devDictionaryProvider.resetCache();
});

describe('devDictionaryProvider', () => {
  it('starts unloaded and uses the default stub fallback', () => {
    expect(devDictionaryProvider.isLoaded()).toBe(false);
    expect(devDictionaryProvider.isStubFallback()).toBe(true);
  });

  it('loads the bundled dictionaries and reports the loaded state', async () => {
    const dictionaries = await devDictionaryProvider.loadAll();

    expect(dictionaries.firstNames.size).toBeGreaterThan(0);
    expect(devDictionaryProvider.isLoaded()).toBe(true);
  });
});
