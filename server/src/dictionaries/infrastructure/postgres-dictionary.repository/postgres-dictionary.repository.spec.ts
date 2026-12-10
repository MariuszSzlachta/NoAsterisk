import { Test } from '@nestjs/testing';
import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import { PostgresDictionaryRepository } from '@dictionaries/infrastructure/postgres-dictionary.repository/postgres-dictionary.repository';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';

describe('PostgresDictionaryRepository', () => {
  const entry = new DictionaryEntry(
    'entry-1',
    DictionaryType.Merchant,
    'Example',
    new Date('2024-01-02T03:04:05.000Z'),
  );

  it('finds entries by type and discards rows with unrecognized types', async () => {
    const rows = [
      {
        id: entry.id,
        type: entry.type,
        value: entry.value,
        createdAt: entry.createdAt,
      },
      {
        id: 'legacy',
        type: 'Unknown',
        value: 'Legacy',
        createdAt: entry.createdAt,
      },
    ];
    const where = jest.fn().mockResolvedValue(rows);
    const from = jest.fn().mockReturnValue({ where });
    const select = jest.fn().mockReturnValue({ from });
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresDictionaryRepository,
        { provide: DRIZZLE, useValue: { select } },
      ],
    }).compile();
    const repository = moduleRef.get(PostgresDictionaryRepository);

    await expect(
      repository.findByType(DictionaryType.Merchant),
    ).resolves.toEqual([entry]);
    expect(where).toHaveBeenCalledTimes(1);
  });

  it('finds all entries', async () => {
    const rows = [
      {
        id: entry.id,
        type: entry.type,
        value: entry.value,
        createdAt: entry.createdAt,
      },
    ];
    const from = jest.fn().mockResolvedValue(rows);
    const select = jest.fn().mockReturnValue({ from });
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresDictionaryRepository,
        { provide: DRIZZLE, useValue: { select } },
      ],
    }).compile();
    const repository = moduleRef.get(PostgresDictionaryRepository);

    await expect(repository.findAll()).resolves.toEqual([entry]);
  });

  it('finds by id and returns undefined when no row exists', async () => {
    const where = jest
      .fn()
      .mockResolvedValueOnce([
        {
          id: entry.id,
          type: entry.type,
          value: entry.value,
          createdAt: entry.createdAt,
        },
      ])
      .mockResolvedValueOnce([]);
    const from = jest.fn().mockReturnValue({ where });
    const select = jest.fn().mockReturnValue({ from });
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresDictionaryRepository,
        { provide: DRIZZLE, useValue: { select } },
      ],
    }).compile();
    const repository = moduleRef.get(PostgresDictionaryRepository);

    await expect(repository.findById(entry.id)).resolves.toEqual(entry);
    await expect(repository.findById('missing')).resolves.toBeUndefined();
  });

  it('saves an entry and returns the same domain entry', async () => {
    const onConflictDoNothing = jest.fn().mockResolvedValue(undefined);
    const values = jest.fn().mockReturnValue({ onConflictDoNothing });
    const insert = jest.fn().mockReturnValue({ values });
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresDictionaryRepository,
        { provide: DRIZZLE, useValue: { insert } },
      ],
    }).compile();
    const repository = moduleRef.get(PostgresDictionaryRepository);

    await expect(repository.save(entry)).resolves.toBe(entry);
    expect(values).toHaveBeenCalledWith({
      id: entry.id,
      type: entry.type,
      value: entry.value,
      createdAt: entry.createdAt,
    });
  });

  it('skips empty batches and returns the database count or input count', async () => {
    const onConflictDoNothing = jest
      .fn()
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: null });
    const values = jest.fn().mockReturnValue({ onConflictDoNothing });
    const insert = jest.fn().mockReturnValue({ values });
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresDictionaryRepository,
        { provide: DRIZZLE, useValue: { insert } },
      ],
    }).compile();
    const repository = moduleRef.get(PostgresDictionaryRepository);

    await expect(repository.saveBatch([])).resolves.toBe(0);
    expect(insert).not.toHaveBeenCalled();
    await expect(repository.saveBatch([entry, entry])).resolves.toBe(1);
    await expect(repository.saveBatch([entry])).resolves.toBe(1);
  });

  it('deletes by id', async () => {
    const where = jest.fn().mockResolvedValue(undefined);
    const deleteQuery = jest.fn().mockReturnValue({ where });
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresDictionaryRepository,
        { provide: DRIZZLE, useValue: { delete: deleteQuery } },
      ],
    }).compile();
    const repository = moduleRef.get(PostgresDictionaryRepository);

    await expect(repository.delete(entry.id)).resolves.toBeUndefined();
    expect(deleteQuery).toHaveBeenCalledTimes(1);
  });

  it('checks whether a typed value exists', async () => {
    const limit = jest
      .fn()
      .mockResolvedValueOnce([{ id: entry.id }])
      .mockResolvedValueOnce([]);
    const where = jest.fn().mockReturnValue({ limit });
    const from = jest.fn().mockReturnValue({ where });
    const select = jest.fn().mockReturnValue({ from });
    const moduleRef = await Test.createTestingModule({
      providers: [
        PostgresDictionaryRepository,
        { provide: DRIZZLE, useValue: { select } },
      ],
    }).compile();
    const repository = moduleRef.get(PostgresDictionaryRepository);

    await expect(
      repository.existsByTypeAndValue(DictionaryType.Merchant, entry.value),
    ).resolves.toBe(true);
    await expect(
      repository.existsByTypeAndValue(DictionaryType.Merchant, 'Missing'),
    ).resolves.toBe(false);
  });
});
