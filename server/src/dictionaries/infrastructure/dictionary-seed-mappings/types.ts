import type { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';

export interface DictionarySeedMapping {
  readonly file: string;
  readonly type: DictionaryType;
}
