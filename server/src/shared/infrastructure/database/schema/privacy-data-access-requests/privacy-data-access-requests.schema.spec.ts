import { getTableConfig } from 'drizzle-orm/pg-core';
import { privacyDataAccessRequests } from '@shared/infrastructure/database/schema/privacy-data-access-requests';

describe('Privacy case schema', () => {
  it('requires an opaque case id, revision and case record with optional retained data and expiry', () => {
    const { columns } = getTableConfig(privacyDataAccessRequests);
    expect(
      columns.filter(({ notNull }) => notNull).map(({ name }) => name),
    ).toEqual(['id', 'version', 'record']);
    expect(
      columns.filter(({ primary }) => primary).map(({ name }) => name),
    ).toEqual(['id']);
    expect(
      columns.filter(({ notNull }) => !notNull).map(({ name }) => name),
    ).toEqual(['retained_collection', 'purge_at']);
  });
});
