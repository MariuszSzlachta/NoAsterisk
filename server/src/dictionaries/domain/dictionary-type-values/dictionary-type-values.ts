import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';

export const DICTIONARY_TYPE_VALUES: ReadonlySet<string> = new Set(
  Object.values(DictionaryType),
);
