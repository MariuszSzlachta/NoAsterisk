import { DICTIONARY_TYPE_VALUES } from '@dictionaries/domain/dictionary-type-values';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';

describe('DICTIONARY_TYPE_VALUES', () => {
  it('contains every dictionary type value', () => {
    expect(DICTIONARY_TYPE_VALUES).toEqual(
      new Set(Object.values(DictionaryType)),
    );
  });
});
