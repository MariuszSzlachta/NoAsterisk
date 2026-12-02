import { and, asc, eq, lte, or, sql } from 'drizzle-orm';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database.providers';
import { inviteCodes } from '@shared/infrastructure/database/schema';
import type { SubjectReadScope } from '@privacy/infrastructure/repositories/postgres-subject-data/types';

export const readSubjectInvitations = async (
  db: DrizzleDatabase,
  scope: SubjectReadScope,
): Promise<readonly object[]> =>
  db
    .select({
      invitationId: inviteCodes.id,
      issuedBySubject: sql<boolean>`${inviteCodes.createdBy} = ${scope.userId}`,
      status: inviteCodes.status,
      createdAt: inviteCodes.createdAt,
      expiresAt: inviteCodes.expiresAt,
      usedBySubjectAt: sql<
        string | null
      >`case when ${inviteCodes.usedBy} = ${scope.userId} then ${inviteCodes.usedAt} end`,
    })
    .from(inviteCodes)
    .where(
      and(
        lte(inviteCodes.createdAt, scope.cutoff),
        or(
          eq(inviteCodes.createdBy, scope.userId),
          and(
            eq(inviteCodes.usedBy, scope.userId),
            lte(inviteCodes.usedAt, scope.cutoff),
          ),
        ),
      ),
    )
    .orderBy(asc(inviteCodes.id));
