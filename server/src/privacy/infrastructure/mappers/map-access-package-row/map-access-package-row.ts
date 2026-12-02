import type { privacyDataAccessPackages } from '@shared/infrastructure/database/schema';
import type { StoredDataAccessPackage } from '@privacy/domain/ports/data-access-request-repository/types';

export const mapAccessPackageRow = (
  row: typeof privacyDataAccessPackages.$inferSelect,
): StoredDataAccessPackage => ({
  revision: row.revision,
  encryptedPackage: row.encryptedPackage,
  expiresAt: row.expiresAt,
  grantDigest: row.grantDigest ?? undefined,
});
