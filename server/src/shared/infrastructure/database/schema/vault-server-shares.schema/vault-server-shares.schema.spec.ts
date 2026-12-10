import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { vaultServerShares } from '@shared/infrastructure/database/schema/vault-server-shares.schema';

describe('vault_server_shares schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(vaultServerShares);

    expect(name).toBe('vault_server_shares');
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
        name: 'device_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'ciphertext',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'nonce',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'auth_tag',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'infrastructure_key_version',
        notNull: true,
        hasDefault: false,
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
        columns: ['device_id'],
        table: 'vault_devices',
        foreignColumns: ['id'],
        onDelete: 'cascade',
        onUpdate: 'no action',
      },
    ]);
  });
});
