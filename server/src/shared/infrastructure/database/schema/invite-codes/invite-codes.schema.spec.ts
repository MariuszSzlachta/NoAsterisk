import { getTableConfig } from 'drizzle-orm/pg-core';
import { inviteCodes } from '@shared/infrastructure/database/schema/invite-codes';

describe('Invite code schema', () => {
  it('keeps invite codes unique and references their creator and redeemer', () => {
    const { name, columns, foreignKeys, primaryKeys, uniqueConstraints } =
      getTableConfig(inviteCodes);

    expect(name).toBe('invite_codes');
    expect(
      primaryKeys.map(({ columns: keyColumns }) =>
        keyColumns.map(({ name: columnName }) => columnName),
      ),
    ).toEqual([['id']]);
    expect(columns.map(({ name: columnName }) => columnName)).toEqual([
      'id',
      'code',
      'created_by',
      'status',
      'created_at',
      'expires_at',
      'used_by',
      'used_at',
    ]);
    expect(
      uniqueConstraints.map(({ columns: uniqueColumns }) =>
        uniqueColumns.map(({ name: columnName }) => columnName),
      ),
    ).toEqual([['code']]);
    expect(
      foreignKeys.map((key) =>
        key
          .reference()
          .foreignColumns.map(({ name: columnName }) => columnName),
      ),
    ).toEqual([['id'], ['id']]);
  });
});
