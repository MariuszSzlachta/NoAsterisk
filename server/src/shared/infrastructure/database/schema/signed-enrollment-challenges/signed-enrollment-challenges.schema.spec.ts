import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { signedEnrollmentChallenges } from '@shared/infrastructure/database/schema/signed-enrollment-challenges';

describe('signed_enrollment_challenges schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(signedEnrollmentChallenges);

    expect(name).toBe('signed_enrollment_challenges');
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
        name: 'challenge',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'intent',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'encrypted_share',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'created_at',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'expires_at',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'consumed_at',
        notNull: false,
        hasDefault: false,
      },
      {
        name: 'confirmed_at',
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
    expect(checks.map(({ name: checkName }) => checkName)).toEqual([
      'signed_enrollment_challenge_format',
      'signed_enrollment_ttl',
      'signed_enrollment_lifecycle',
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
    ]);
  });
});
