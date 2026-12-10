import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { webauthnCredentials } from '@shared/infrastructure/database/schema/webauthn-credentials.schema';

describe('webauthn_credentials schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(webauthnCredentials);

    expect(name).toBe('webauthn_credentials');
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
        name: 'credential_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'public_key',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'counter',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'transports',
        notNull: false,
        hasDefault: false,
      },
      {
        name: 'supports_prf',
        notNull: true,
        hasDefault: true,
      },
      {
        name: 'credential_device_type',
        notNull: false,
        hasDefault: false,
      },
      {
        name: 'credential_backed_up',
        notNull: true,
        hasDefault: true,
      },
      {
        name: 'created_at',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'last_used_at',
        notNull: false,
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
        columns: ['user_id'],
        table: 'users',
        foreignColumns: ['id'],
        onDelete: 'cascade',
        onUpdate: 'no action',
      },
    ]);
  });
});
