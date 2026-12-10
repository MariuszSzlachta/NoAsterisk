import { and, asc, eq, lte } from 'drizzle-orm';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { permissions } from '@shared/infrastructure/database/schema';
import type { SubjectReadScope } from '@privacy/infrastructure/repositories/postgres-subject-data/types';

export const readSubjectPermissions = async (
  db: DrizzleDatabase,
  scope: SubjectReadScope,
): Promise<readonly object[]> =>
  db
    .select({
      id: permissions.id,
      resourceType: permissions.resourceType,
      resourceId: permissions.resourceId,
      actions: permissions.actions,
      grantedAt: permissions.createdAt,
    })
    .from(permissions)
    .where(
      and(
        eq(permissions.userId, scope.userId),
        lte(permissions.createdAt, scope.cutoff),
      ),
    )
    .orderBy(asc(permissions.id));
