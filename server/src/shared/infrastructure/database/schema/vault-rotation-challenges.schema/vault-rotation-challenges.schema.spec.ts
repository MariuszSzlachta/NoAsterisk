import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { vaultRotationChallenges } from '@shared/infrastructure/database/schema/vault-rotation-challenges.schema';

describe('vault_rotation_challenges schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(vaultRotationChallenges);

    expect(name).toBe('vault_rotation_challenges');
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
        name: 'workspace_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'vault_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'device_id',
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
        name: 'challenge',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'expires_at',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'current_recovery_public_key',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'next_recovery_public_key',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'signing_public_key',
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
        name: 'passkey_envelope',
        notNull: false,
        hasDefault: false,
      },
      {
        name: 'created_at',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'consumed_at',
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
        name: 'vault_rotation_challenges_challenge_unique',
        unique: true,
      },
      {
        name: 'vault_rotation_challenges_scope_idx',
        unique: false,
      },
    ]);
    expect(
      uniqueConstraints.map(({ columns: keyColumns }) =>
        keyColumns.map(({ name: columnName }) => columnName),
      ),
    ).toEqual([]);
    expect(checks.map(({ name: checkName }) => checkName)).toEqual([
      'vault_rotation_challenges_format',
      'vault_rotation_challenges_ttl',
      'vault_rotation_challenges_recovery_keys',
      'vault_rotation_challenges_lifecycle',
    ]);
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
        columns: ['workspace_id'],
        table: 'workspaces',
        foreignColumns: ['id'],
        onDelete: 'cascade',
        onUpdate: 'no action',
      },
      {
        columns: ['vault_id'],
        table: 'vaults',
        foreignColumns: ['id'],
        onDelete: 'cascade',
        onUpdate: 'no action',
      },
    ]);
  });
});
