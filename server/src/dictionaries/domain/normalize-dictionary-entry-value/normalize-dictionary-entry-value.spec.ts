import { normalizeDictionaryEntryValue } from '@dictionaries/domain/normalize-dictionary-entry-value';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';

describe('normalizeDictionaryEntryValue', () => {
  it.each([
    [DictionaryType.Merchant, '  Biedronka  ', 'BIEDRONKA'],
    [DictionaryType.City, '  Warszawa  ', 'WARSZAWA'],
    [DictionaryType.FirstName, '  Jan  ', 'jan'],
    [DictionaryType.Surname, '  Kowalski  ', 'kowalski'],
    [DictionaryType.Phrase, '  Przelew Własny  ', 'przelew własny'],
  ])('normalizes %s values', (type, value, expected) => {
    expect(normalizeDictionaryEntryValue(type, value)).toBe(expected);
  });
});
