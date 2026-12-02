import { getTableConfig } from 'drizzle-orm/pg-core';
import { privacyDataAccessAudit } from '@shared/infrastructure/database/schema/privacy-data-access-audit';

describe('Privacy audit schema', () => {
  it('keeps audit revisions and idempotency keys unique within their own case', () => {
    const { primaryKeys, indexes, foreignKeys } = getTableConfig(
      privacyDataAccessAudit,
    );
    expect(
      primaryKeys.map(({ columns }) => columns.map(({ name }) => name)),
    ).toEqual([['request_id', 'version']]);
    expect(
      indexes.map(({ config }) => ({
        name: config.name,
        unique: config.unique,
      })),
    ).toEqual([
      { name: 'privacy_data_access_audit_generation_idx', unique: true },
      { name: 'privacy_data_access_audit_idempotency_idx', unique: true },
    ]);
    expect(foreignKeys.map(({ onDelete }) => onDelete)).toEqual(['cascade']);
    expect(
      foreignKeys.map((key) =>
        key.reference().foreignColumns.map(({ name }) => name),
      ),
    ).toEqual([['id']]);
  });
});
