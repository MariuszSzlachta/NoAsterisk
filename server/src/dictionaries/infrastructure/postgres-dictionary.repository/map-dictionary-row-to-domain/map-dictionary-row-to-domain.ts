import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { isDictionaryType } from '@dictionaries/domain/dictionary-type.guard';
import { dictionaries } from '@shared/infrastructure/database/schema';

export const mapDictionaryRowToDomain = (
  row: typeof dictionaries.$inferSelect | undefined,
): DictionaryEntry | undefined => {
  if (!row) {
    return undefined;
  }

  if (!isDictionaryType(row.type)) {
    return undefined;
  }

  return new DictionaryEntry(row.id, row.type, row.value, row.createdAt);
};
