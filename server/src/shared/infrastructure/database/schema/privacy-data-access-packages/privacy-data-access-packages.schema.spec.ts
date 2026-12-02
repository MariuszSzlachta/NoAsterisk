import { getTableConfig } from 'drizzle-orm/pg-core';
import { privacyDataAccessPackages } from '@shared/infrastructure/database/schema/privacy-data-access-packages';

describe('Privacy package schema', () => {
  it('indexes package expiry and cascades removal when the case is deleted', () => {
    const { indexes, foreignKeys } = getTableConfig(privacyDataAccessPackages);
    expect(indexes.map(({ config }) => config.name)).toEqual([
      'privacy_data_access_packages_expiry_idx',
    ]);
    expect(foreignKeys.map(({ onDelete }) => onDelete)).toEqual(['cascade']);
    expect(
      foreignKeys.map((key) =>
        key.reference().foreignColumns.map(({ name }) => name),
      ),
    ).toEqual([['id']]);
  });
});
