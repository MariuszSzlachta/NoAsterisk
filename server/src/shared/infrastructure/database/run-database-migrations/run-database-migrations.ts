import { Logger } from '@nestjs/common';

export const runDatabaseMigrations = async (
  applyMigrations: () => Promise<void>,
  closePool: () => Promise<void>,
): Promise<void> => {
  Logger.log('Running migrations...');
  await applyMigrations();
  Logger.log('Migrations complete.');
  await closePool();
};
