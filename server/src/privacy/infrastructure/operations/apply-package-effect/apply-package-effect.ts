import { and, eq, gt, sql } from 'drizzle-orm';
import { privacyDataAccessPackages as packages } from '@shared/infrastructure/database/schema';
import type { PackageEffect } from '@privacy/domain/ports/data-access-request-repository/types';
import type { PrivacyTransaction } from '@privacy/infrastructure/repositories/postgres-data-access-request/types';

export const applyPackageEffect = async (
  tx: PrivacyTransaction,
  requestId: string,
  effect: PackageEffect,
): Promise<boolean> => {
  const ownsPackage = eq(packages.requestId, requestId);
  switch (effect.kind) {
    case 'Keep':
      return true;
    case 'Remove':
      await tx.delete(packages).where(ownsPackage);
      return true;
    case 'Replace':
      await tx.delete(packages).where(ownsPackage);
      await tx.insert(packages).values({ requestId, ...effect.package });
      return true;
    case 'Revoke':
      await tx.update(packages).set({ grantDigest: null }).where(ownsPackage);
      return true;
    case 'Grant': {
      const updated = await tx
        .update(packages)
        .set({ grantDigest: effect.digest })
        .where(
          and(
            ownsPackage,
            eq(packages.revision, effect.revision),
            gt(packages.expiresAt, sql`clock_timestamp()`),
          ),
        )
        .returning({ requestId: packages.requestId });
      return updated.length === 1;
    }
    case 'Require':
    case 'CheckGrant': {
      const matches = await tx
        .select({ requestId: packages.requestId })
        .from(packages)
        .where(
          and(
            ownsPackage,
            eq(packages.revision, effect.revision),
            effect.kind === 'CheckGrant'
              ? eq(packages.grantDigest, effect.digest)
              : undefined,
            gt(packages.expiresAt, sql`clock_timestamp()`),
          ),
        )
        .for('update');
      return matches.length === 1;
    }
  }
};
