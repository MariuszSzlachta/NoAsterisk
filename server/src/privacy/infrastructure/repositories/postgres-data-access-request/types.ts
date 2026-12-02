import type { DrizzleDatabase } from '@shared/infrastructure/database/database.providers';

export type PrivacyTransaction = Parameters<
  Parameters<DrizzleDatabase['transaction']>[0]
>[0];
