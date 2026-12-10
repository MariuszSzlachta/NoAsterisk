import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { DictionaryResponseDto } from '@dictionaries/application/dto/dictionary-response';

export class DictionaryResponseMapper {
  static toGroupedDto(
    entries: ReadonlyArray<DictionaryEntry>,
  ): DictionaryResponseDto {
    const valuesFor = (type: DictionaryType): readonly string[] =>
      entries
        .filter((entry) => entry.type === type)
        .map((entry) => entry.value);

    const firstNames = valuesFor(DictionaryType.FirstName);
    const surnames = valuesFor(DictionaryType.Surname);
    const merchants = valuesFor(DictionaryType.Merchant);
    const cities = valuesFor(DictionaryType.City);
    const phrases = valuesFor(DictionaryType.Phrase);

    return {
      firstNames,
      surnames,
      merchants,
      cities,
      phrases,
    };
  }

  static toValuesList(
    entries: ReadonlyArray<DictionaryEntry>,
  ): readonly string[] {
    return entries.map((entry) => entry.value);
  }
}
