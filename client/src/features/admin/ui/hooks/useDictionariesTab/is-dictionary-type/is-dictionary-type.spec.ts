import { describe, expect, it } from 'vitest';

import { isDictionaryType } from '#features/admin/ui/hooks/useDictionariesTab/is-dictionary-type';

describe('isDictionaryType', () => {
  it.each(['firstNames', 'surnames', 'cities', 'merchants', 'phrases'])(
    'accepts %s',
    (value) => {
      expect(isDictionaryType(value)).toBe(true);
    },
  );

  it.each(['', 'unknown', 'FirstNames'])('rejects %s', (value) => {
    expect(isDictionaryType(value)).toBe(false);
  });
});
