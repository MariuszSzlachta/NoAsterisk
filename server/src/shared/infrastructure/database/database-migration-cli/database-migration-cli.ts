import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { runDatabaseMigrations } from '@shared/infrastructure/database/run-database-migrations';

export const runDatabaseMigrationCli = async (): Promise<void> => {
  const pool = new Pool({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    database: process.env.DB_NAME ?? 'budget',
    user: process.env.DB_USER ?? 'budget_app',
    password: process.env.DB_PASSWORD ?? '',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,
  });
  const db = drizzle(pool);
  try {
    await runDatabaseMigrations(
      () => migrate(db, { migrationsFolder: './drizzle/migrations' }),
      () => pool.end(),
    );
  } catch (error) {
    Logger.error('Migration failed:', error);
    process.exit(1);
  }
};
