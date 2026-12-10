import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { mapDictionaryRowToDomain } from '@dictionaries/infrastructure/postgres-dictionary.repository/map-dictionary-row-to-domain';
import { dictionaries } from '@shared/infrastructure/database/schema';

describe('mapDictionaryRowToDomain', () => {
  const createdAt = new Date('2024-01-02T03:04:05.000Z');

  it('maps a recognized row to a domain entry', () => {
    const row: typeof dictionaries.$inferSelect = {
      id: 'entry-1',
      type: DictionaryType.Merchant,
      value: 'Example',
      createdAt,
    };

    expect(mapDictionaryRowToDomain(row)).toEqual(
      new DictionaryEntry(
        row.id,
        DictionaryType.Merchant,
        row.value,
        createdAt,
      ),
    );
  });

  it('returns undefined for a missing row', () => {
    expect(mapDictionaryRowToDomain(undefined)).toBeUndefined();
  });

  it('returns undefined for an unrecognized row type', () => {
    const row: typeof dictionaries.$inferSelect = {
      id: 'entry-1',
      type: 'Unknown',
      value: 'Example',
      createdAt,
    };

    expect(mapDictionaryRowToDomain(row)).toBeUndefined();
  });
});
