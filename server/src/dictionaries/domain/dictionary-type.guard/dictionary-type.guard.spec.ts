import { isDictionaryType } from '@dictionaries/domain/dictionary-type.guard';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';

describe('isDictionaryType', () => {
  it.each(Object.values(DictionaryType))('accepts %s', (value) => {
    expect(isDictionaryType(value)).toBe(true);
  });

  it('rejects an unsupported type', () => {
    expect(isDictionaryType('Unsupported')).toBe(false);
  });
});
