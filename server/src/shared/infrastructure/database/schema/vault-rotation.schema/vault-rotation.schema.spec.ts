import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { vaultRotations } from '@shared/infrastructure/database/schema/vault-rotation.schema';

describe('vault_rotations schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(vaultRotations);

    expect(name).toBe('vault_rotations');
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
        name: 'vault_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'user_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'device_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'idempotency_key',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'current_key_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'next_key_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'envelope_purpose',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'envelope',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'protocol_version',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'crypto_suite',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'revoked_device_count',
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
        name: 'vault_rotations_vault_id_idempotency_key_unique',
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
        columns: ['vault_id'],
        table: 'vaults',
        foreignColumns: ['id'],
        onDelete: 'cascade',
        onUpdate: 'no action',
      },
      {
        columns: ['user_id'],
        table: 'users',
        foreignColumns: ['id'],
        onDelete: 'cascade',
        onUpdate: 'no action',
      },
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
