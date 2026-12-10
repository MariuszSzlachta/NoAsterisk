import { ENCRYPTED_DATABASE_NAME } from '#shared/adapters/persistence/dexie/database-name/encrypted-database-name';

export const getAccountDatabaseName = (
  userId: string,
  workspaceId: string,
): string => `${ENCRYPTED_DATABASE_NAME}:${userId}:${workspaceId}`;
