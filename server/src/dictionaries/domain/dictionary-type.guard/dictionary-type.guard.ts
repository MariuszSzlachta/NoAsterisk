import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { DICTIONARY_TYPE_VALUES } from '@dictionaries/domain/dictionary-type-values';

export const isDictionaryType = (value: string): value is DictionaryType =>
  DICTIONARY_TYPE_VALUES.has(value);
