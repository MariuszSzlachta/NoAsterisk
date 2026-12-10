import { afterEach, describe, expect, it, vi } from 'vitest';

import { dictionaryProvider } from '#features/csv-import/api/dictionaryProvider/dictionaryProvider';
import { isDictionaryStubFallback } from '#features/csv-import/api/dictionaryProvider/is-dictionary-stub-fallback';

describe('isDictionaryStubFallback', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports the provider fallback status', () => {
    vi.spyOn(dictionaryProvider, 'isStubFallback').mockReturnValue(true);

    expect(isDictionaryStubFallback()).toBe(true);
  });
});
