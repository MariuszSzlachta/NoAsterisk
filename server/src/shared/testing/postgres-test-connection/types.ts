import type { Pool } from 'pg';

import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';

export interface PostgresTestConnection {
  readonly pool: Pool;
  readonly database: DrizzleDatabase;
}

export interface PostgresTestEnvironment {
  readonly databaseName: string;
  readonly port: number;
  readonly user: string;
  readonly password: string;
}
