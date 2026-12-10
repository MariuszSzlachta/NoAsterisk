import { User } from '@auth/domain/user.entity';
import { isUserRole } from '@auth/infrastructure/persistence/is-user-role';
import { parseUserPreferences } from '@auth/infrastructure/persistence/parse-user-preferences';
import { users } from '@shared/infrastructure/database/schema';

export const mapUserRowToDomain = (
  row: typeof users.$inferSelect | undefined,
): User | undefined => {
  if (row === undefined) {
    return undefined;
  }

  if (!isUserRole(row.role)) {
    throw new Error(`Corrupted DB data: invalid user role '${row.role}'`);
  }

  return new User(
    row.id,
    row.email,
    row.passwordHash,
    row.role,
    row.workspaceId,
    row.createdAt,
    row.displayName ?? undefined,
    parseUserPreferences(row.preferences),
    row.tokenVersion,
    row.privacyPolicyVersion ?? undefined,
    row.termsVersion ?? undefined,
    row.consentAt ?? undefined,
  );
};
