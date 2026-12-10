import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';

export const normalizeDictionaryEntryValue = (
  type: DictionaryType,
  value: string,
): string => {
  const trimmed = value.trim();
  switch (type) {
    case DictionaryType.Merchant:
    case DictionaryType.City:
      return trimmed.toUpperCase();
    case DictionaryType.FirstName:
    case DictionaryType.Surname:
    case DictionaryType.Phrase:
      return trimmed.toLowerCase();
  }
};
