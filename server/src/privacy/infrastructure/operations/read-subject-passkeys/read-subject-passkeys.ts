import { and, asc, eq, lte } from 'drizzle-orm';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import {
  webauthnChallenges,
  webauthnCredentials,
} from '@shared/infrastructure/database/schema';
import type { SubjectReadScope } from '@privacy/infrastructure/repositories/postgres-subject-data/types';

export const readSubjectPasskeys = async (
  db: DrizzleDatabase,
  scope: SubjectReadScope,
): Promise<readonly object[]> => {
  const [credentials, operations] = await Promise.all([
    db
      .select({
        credentialId: webauthnCredentials.credentialId,
        publicVerificationKey: webauthnCredentials.publicKey,
        transports: webauthnCredentials.transports,
        supportsPrf: webauthnCredentials.supportsPrf,
        deviceType: webauthnCredentials.credentialDeviceType,
        backedUp: webauthnCredentials.credentialBackedUp,
        registeredAt: webauthnCredentials.createdAt,
        lastUsedAt: webauthnCredentials.lastUsedAt,
        revokedAt: webauthnCredentials.revokedAt,
      })
      .from(webauthnCredentials)
      .where(
        and(
          eq(webauthnCredentials.userId, scope.userId),
          lte(webauthnCredentials.createdAt, scope.cutoff),
        ),
      )
      .orderBy(asc(webauthnCredentials.id)),
    db
      .select({
        operationId: webauthnChallenges.id,
        type: webauthnChallenges.type,
        deviceId: webauthnChallenges.deviceId,
        createdAt: webauthnChallenges.createdAt,
        expiresAt: webauthnChallenges.expiresAt,
        consumedAt: webauthnChallenges.consumedAt,
      })
      .from(webauthnChallenges)
      .where(
        and(
          eq(webauthnChallenges.userId, scope.userId),
          lte(webauthnChallenges.createdAt, scope.cutoff),
        ),
      )
      .orderBy(asc(webauthnChallenges.id)),
  ]);
  if (credentials.length + operations.length === 0) {
    return [];
  }

  return [{ credentials, operations }];
};
