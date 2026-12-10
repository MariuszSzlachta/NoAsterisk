import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { vaultDevices } from '@shared/infrastructure/database/schema/vault-devices.schema';

describe('vault_devices schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(vaultDevices);

    expect(name).toBe('vault_devices');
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
        name: 'user_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'keyset_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'device_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'signing_public_key',
        notNull: false,
        hasDefault: false,
      },
      {
        name: 'status',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'revoked',
        notNull: true,
        hasDefault: true,
      },
      {
        name: 'created_at',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'last_seen_at',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'revoked_at',
        notNull: false,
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
        name: 'vault_devices_user_device_unique',
        unique: true,
      },
    ]);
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
        columns: ['user_id'],
        table: 'users',
        foreignColumns: ['id'],
        onDelete: 'cascade',
        onUpdate: 'no action',
      },
      {
        columns: ['keyset_id'],
        table: 'vault_keysets',
        foreignColumns: ['id'],
        onDelete: 'cascade',
        onUpdate: 'no action',
      },
    ]);
  });
});
