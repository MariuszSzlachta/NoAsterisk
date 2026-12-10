import { getTableConfig } from 'drizzle-orm/pg-core';
import { inviteCodes } from '@shared/infrastructure/database/schema/invite-codes';

describe('Invite code schema', () => {
  it('keeps invite codes unique and references their creator and redeemer', () => {
    const { name, columns, foreignKeys } = getTableConfig(inviteCodes);

    expect(name).toBe('invite_codes');
    expect(
      columns.filter((column) => column.primary).map((column) => column.name),
    ).toEqual(['id']);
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
      columns.filter((column) => column.isUnique).map((column) => column.name),
    ).toEqual(['code']);
    expect(
      foreignKeys.map((key) =>
        key
          .reference()
          .foreignColumns.map(({ name: columnName }) => columnName),
      ),
    ).toEqual([['id'], ['id']]);
  });
});
