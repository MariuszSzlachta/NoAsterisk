import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

export type DrizzleDatabase = NodePgDatabase<
  typeof import('@shared/infrastructure/database/schema')
>;
