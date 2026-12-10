import { DomainError } from '@budget/domain';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { normalizeDictionaryEntryValue } from '@dictionaries/domain/normalize-dictionary-entry-value';
import { isDictionaryType } from '@dictionaries/domain/dictionary-type.guard';

export class DictionaryEntry {
  readonly type: DictionaryType;

  constructor(
    readonly id: string,
    type: string,
    readonly value: string,
    readonly createdAt: Date,
  ) {
    if (!id) {
      throw new DomainError('DictionaryEntry ID is required');
    }

    if (!isDictionaryType(type)) {
      throw new DomainError('DictionaryEntry type is invalid');
    }

    this.type = type;
    if (!value || !value.trim()) {
      throw new DomainError('DictionaryEntry value is required');
    }

    if (value.length > 255) {
      throw new DomainError('DictionaryEntry value too long');
    }
  }

  static create(props: {
    readonly type: DictionaryType;
    readonly value: string;
  }): DictionaryEntry {
    const normalized = normalizeDictionaryEntryValue(props.type, props.value);
    return new DictionaryEntry(
      crypto.randomUUID(),
      props.type,
      normalized,
      new Date(),
    );
  }
}
