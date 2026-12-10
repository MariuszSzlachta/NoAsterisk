import { getTableName } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { transactions } from '@shared/infrastructure/database/schema/transactions.schema';

describe('transactions schema', () => {
  it('preserves its SQL table, column and constraint contracts', () => {
    const {
      name,
      columns,
      primaryKeys,
      indexes,
      uniqueConstraints,
      checks,
      foreignKeys,
    } = getTableConfig(transactions);

    expect(name).toBe('transactions');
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
        name: 'account_id',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'title',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'amount',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'currency',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'type',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'date',
        notNull: true,
        hasDefault: false,
      },
      {
        name: 'category_ids',
        notNull: true,
        hasDefault: true,
      },
      {
        name: 'content_hash',
        notNull: false,
        hasDefault: false,
      },
      {
        name: 'budget_id',
        notNull: false,
        hasDefault: false,
      },
      {
        name: 'balance',
        notNull: false,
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
        name: 'idx_transactions_workspace',
        unique: false,
      },
      {
        name: 'idx_transactions_content_hash',
        unique: false,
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
        columns: ['workspace_id'],
        table: 'workspaces',
        foreignColumns: ['id'],
        onDelete: 'no action',
        onUpdate: 'no action',
      },
    ]);
  });
});
