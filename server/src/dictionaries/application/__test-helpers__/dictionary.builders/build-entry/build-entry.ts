import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';

export const buildEntry = (
  overrides: Partial<{
    readonly id: string;
    readonly type: DictionaryType;
    readonly value: string;
  }> = {},
): DictionaryEntry =>
  new DictionaryEntry(
    overrides.id ?? 'entry-1',
    overrides.type ?? DictionaryType.FirstName,
    overrides.value ?? 'jan',
    new Date('2025-01-01'),
  );
