import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { InMemoryDictionaryRepository } from '@dictionaries/infrastructure/in-memory-dictionary.repository';

describe('InMemoryDictionaryRepository', () => {
  it('finds entries by type in insertion order', async () => {
    const repository = new InMemoryDictionaryRepository();
    const first = new DictionaryEntry(
      'first',
      DictionaryType.FirstName,
      'Alice',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const otherType = new DictionaryEntry(
      'other',
      DictionaryType.Merchant,
      'shop',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const second = new DictionaryEntry(
      'second',
      DictionaryType.FirstName,
      'Bob',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    await repository.save(first);
    await repository.save(otherType);
    await repository.save(second);

    await expect(
      repository.findByType(DictionaryType.FirstName),
    ).resolves.toEqual([first, second]);
  });

  it('finds all entries in insertion order and returns an empty list when empty', async () => {
    const repository = new InMemoryDictionaryRepository();
    const first = new DictionaryEntry(
      'first',
      DictionaryType.FirstName,
      'Alice',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const second = new DictionaryEntry(
      'second',
      DictionaryType.Merchant,
      'shop',
      new Date('2025-01-01T00:00:00.000Z'),
    );

    await expect(repository.findAll()).resolves.toEqual([]);
    await repository.save(first);
    await repository.save(second);

    await expect(repository.findAll()).resolves.toEqual([first, second]);
  });

  it('finds an entry by id and returns undefined when missing', async () => {
    const repository = new InMemoryDictionaryRepository();
    const entry = new DictionaryEntry(
      'entry',
      DictionaryType.FirstName,
      'Alice',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    await repository.save(entry);

    await expect(repository.findById('entry')).resolves.toBe(entry);
    await expect(repository.findById('missing')).resolves.toBeUndefined();
  });

  it('saves an entry and replaces a matching id without changing its insertion position', async () => {
    const repository = new InMemoryDictionaryRepository();
    const first = new DictionaryEntry(
      'first',
      DictionaryType.FirstName,
      'Alice',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const second = new DictionaryEntry(
      'second',
      DictionaryType.Merchant,
      'shop',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const replacement = new DictionaryEntry(
      'first',
      DictionaryType.FirstName,
      'Alicia',
      new Date('2025-01-01T00:00:00.000Z'),
    );

    await expect(repository.save(first)).resolves.toBe(first);
    await repository.save(second);
    await expect(repository.save(replacement)).resolves.toBe(replacement);

    await expect(repository.findAll()).resolves.toEqual([replacement, second]);
  });

  it('saves a batch, replaces matching ids, and returns the input count', async () => {
    const repository = new InMemoryDictionaryRepository();
    const existing = new DictionaryEntry(
      'existing',
      DictionaryType.FirstName,
      'Alice',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const replacement = new DictionaryEntry(
      'existing',
      DictionaryType.FirstName,
      'Alicia',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    const added = new DictionaryEntry(
      'added',
      DictionaryType.Merchant,
      'shop',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    await repository.save(existing);

    await expect(repository.saveBatch([replacement, added])).resolves.toBe(2);
    await expect(repository.findAll()).resolves.toEqual([replacement, added]);
    await expect(repository.saveBatch([])).resolves.toBe(0);
  });

  it('deletes an entry by id and tolerates a missing id', async () => {
    const repository = new InMemoryDictionaryRepository();
    const entry = new DictionaryEntry(
      'entry',
      DictionaryType.FirstName,
      'Alice',
      new Date('2025-01-01T00:00:00.000Z'),
    );
    await repository.save(entry);

    await repository.delete('entry');
    await repository.delete('missing');

    await expect(repository.findById('entry')).resolves.toBeUndefined();
  });

  it('checks whether an entry has the requested type and value', async () => {
    const repository = new InMemoryDictionaryRepository();
    await repository.save(
      new DictionaryEntry(
        'entry',
        DictionaryType.FirstName,
        'Alice',
        new Date('2025-01-01T00:00:00.000Z'),
      ),
    );

    await expect(
      repository.existsByTypeAndValue(DictionaryType.FirstName, 'Alice'),
    ).resolves.toBe(true);
    await expect(
      repository.existsByTypeAndValue(DictionaryType.Merchant, 'Alice'),
    ).resolves.toBe(false);
    await expect(
      repository.existsByTypeAndValue(DictionaryType.FirstName, 'Bob'),
    ).resolves.toBe(false);
  });

  it('clears all entries', async () => {
    const repository = new InMemoryDictionaryRepository();
    await repository.save(
      new DictionaryEntry(
        'entry',
        DictionaryType.FirstName,
        'Alice',
        new Date('2025-01-01T00:00:00.000Z'),
      ),
    );

    repository.clear();

    await expect(repository.findAll()).resolves.toEqual([]);
  });
});
