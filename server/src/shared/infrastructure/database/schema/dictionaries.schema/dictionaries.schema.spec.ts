import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { dictionaries } from '@shared/infrastructure/database/schema/dictionaries.schema';

describe('dictionaries schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(dictionaries);

    expect(name).toBe('dictionaries');
    expect(
      columns.map(({ name: columnName, notNull, hasDefault }) => ({
        name: columnName,
        notNull,
        hasDefault,
      })),
    ).toEqual([
      {
        name: 'id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'type',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'value',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'created_at',
        notNull: true,
        hasDefault: false,
      },
    ]);
    expect(
      primaryKeys.map(({ columns: keyColumns }) =>
        keyColumns.map(({ name: columnName }) => columnName),
      ),
    ).toEqual([]);
    expect(
      indexes.map(({ config }) => ({
        name: config.name,
        unique: config.unique,
      })),
    ).toEqual([
      {
        name: 'idx_dictionaries_type',
        unique: false,
      },
    ]);
    expect(
      uniqueConstraints.map(({ columns: keyColumns }) =>
        keyColumns.map(({ name: columnName }) => columnName),
      ),
    ).toEqual([['type', 'value']]);
    expect(checks.map(({ name: checkName }) => checkName)).toEqual([]);
    expect(
      foreignKeys.map((key) => {
        const reference = key.reference();
        return {
          columns: reference.columns.map(({ name: columnName }) => columnName),
          table: getTableName(reference.foreignTable),
          foreignColumns: reference.foreignColumns.map(
            ({ name: columnName }) => columnName,
          ),
          onDelete: key.onDelete,
          onUpdate: key.onUpdate,
        };
      }),
    ).toEqual([]);
  });
});
