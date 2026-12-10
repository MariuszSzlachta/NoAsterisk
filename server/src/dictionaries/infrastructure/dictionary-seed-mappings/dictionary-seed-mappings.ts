import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import type { DictionarySeedMapping } from '@dictionaries/infrastructure/dictionary-seed-mappings';

export const STUB_MAPPINGS: readonly DictionarySeedMapping[] = [
  { file: 'first-names-pl.json', type: DictionaryType.FirstName },
  { file: 'first-names-en.json', type: DictionaryType.FirstName },
  { file: 'surnames-pl.json', type: DictionaryType.Surname },
  { file: 'merchants.json', type: DictionaryType.Merchant },
  { file: 'cities-pl.json', type: DictionaryType.City },
  { file: 'phrases.json', type: DictionaryType.Phrase },
];
