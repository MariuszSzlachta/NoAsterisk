import { and, asc, eq, lte } from 'drizzle-orm';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database.providers';
import {
  signedEnrollmentChallenges,
  vaultEnrollmentChallenges,
  vaultRecoveryAuthorityChallenges,
  vaultRotationChallenges,
} from '@shared/infrastructure/database/schema';
import type { SubjectReadScope } from '@privacy/infrastructure/repositories/postgres-subject-data/types';

export const readSubjectVaultOperations = async (
  db: DrizzleDatabase,
  scope: SubjectReadScope,
): Promise<readonly object[]> => {
  const sources = [
    { type: 'enrollment', table: vaultEnrollmentChallenges },
    { type: 'signed enrollment', table: signedEnrollmentChallenges },
    { type: 'recovery authority', table: vaultRecoveryAuthorityChallenges },
    { type: 'key rotation', table: vaultRotationChallenges },
  ];
  const sections = await Promise.all(
    sources.map(async ({ type, table }) => {
      const operations = await db
        .select({
          operationId: table.id,
          deviceId: table.deviceId,
          vaultId: table.vaultId,
          createdAt: table.createdAt,
          expiresAt: table.expiresAt,
          consumedAt: table.consumedAt,
        })
        .from(table)
        .where(
          and(
            eq(table.userId, scope.userId),
            eq(table.workspaceId, scope.workspaceId),
            lte(table.createdAt, scope.cutoff),
          ),
        )
        .orderBy(asc(table.id));
      return { type, operations };
    }),
  );
  return sections.filter(({ operations }) => operations.length > 0);
};
