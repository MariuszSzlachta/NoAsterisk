import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { buildEntry } from '@dictionaries/application/__test-helpers__/dictionary.builders/build-entry';

describe('buildEntry', () => {
  it('creates a deterministic valid entry with defaults', () => {
    expect(buildEntry()).toEqual(
      new DictionaryEntry(
        'entry-1',
        DictionaryType.FirstName,
        'jan',
        new Date('2025-01-01'),
      ),
    );
  });

  it('uses the supplied entry field overrides', () => {
    expect(
      buildEntry({
        id: 'entry-2',
        type: DictionaryType.Surname,
        value: 'kowalski',
      }),
    ).toEqual(
      new DictionaryEntry(
        'entry-2',
        DictionaryType.Surname,
        'kowalski',
        new Date('2025-01-01'),
      ),
    );
  });
});
