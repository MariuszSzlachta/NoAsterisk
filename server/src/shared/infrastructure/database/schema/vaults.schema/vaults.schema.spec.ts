import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { vaults } from '@shared/infrastructure/database/schema/vaults.schema';

describe('vaults schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(vaults);

    expect(name).toBe('vaults');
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
        name: 'workspace_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'encrypted_blob',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'content_hash',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'byte_size',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'revision',
        notNull: true,
        hasDefault: true,
      },
      {
        name: 'created_at',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'updated_at',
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
    ).toEqual([]);
    expect(
      uniqueConstraints.map(({ columns: keyColumns }) =>
        keyColumns.map(({ name: columnName }) => columnName),
      ),
    ).toEqual([]);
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
    ).toEqual([
      {
        columns: ['workspace_id'],
        table: 'workspaces',
        foreignColumns: ['id'],
        onDelete: 'no action',
        onUpdate: 'no action',
      },
    ]);
  });
});
