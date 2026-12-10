import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { DictionaryResponseMapper } from '@dictionaries/application/mappers/dictionary-response.mapper';

describe('DictionaryResponseMapper', () => {
  it('groups entries by response field while preserving encounter order', () => {
    const entries = [
      new DictionaryEntry(
        'Surname-Kowalski',
        DictionaryType.Surname,
        'Kowalski',
        new Date('2026-01-01'),
      ),
      new DictionaryEntry(
        'FirstName-Anna',
        DictionaryType.FirstName,
        'Anna',
        new Date('2026-01-01'),
      ),
      new DictionaryEntry(
        'Merchant-Market A',
        DictionaryType.Merchant,
        'Market A',
        new Date('2026-01-01'),
      ),
      new DictionaryEntry(
        'FirstName-Jan',
        DictionaryType.FirstName,
        'Jan',
        new Date('2026-01-01'),
      ),
      new DictionaryEntry(
        'City-Warszawa',
        DictionaryType.City,
        'Warszawa',
        new Date('2026-01-01'),
      ),
      new DictionaryEntry(
        'Phrase-Payment',
        DictionaryType.Phrase,
        'Payment',
        new Date('2026-01-01'),
      ),
      new DictionaryEntry(
        'Surname-Nowak',
        DictionaryType.Surname,
        'Nowak',
        new Date('2026-01-01'),
      ),
    ];

    expect(DictionaryResponseMapper.toGroupedDto(entries)).toEqual({
      firstNames: ['Anna', 'Jan'],
      surnames: ['Kowalski', 'Nowak'],
      merchants: ['Market A'],
      cities: ['Warszawa'],
      phrases: ['Payment'],
    });
  });

  it('returns empty groups when there are no entries', () => {
    expect(DictionaryResponseMapper.toGroupedDto([])).toEqual({
      firstNames: [],
      surnames: [],
      merchants: [],
      cities: [],
      phrases: [],
    });
  });

  it('projects values in their original order', () => {
    const entries = [
      new DictionaryEntry(
        'City-Gdańsk',
        DictionaryType.City,
        'Gdańsk',
        new Date('2026-01-01'),
      ),
      new DictionaryEntry(
        'City-Łódź',
        DictionaryType.City,
        'Łódź',
        new Date('2026-01-01'),
      ),
    ];

    expect(DictionaryResponseMapper.toValuesList(entries)).toEqual([
      'Gdańsk',
      'Łódź',
    ]);
  });
});
