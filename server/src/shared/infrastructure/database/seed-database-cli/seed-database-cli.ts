import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { runSeedDatabase } from '@shared/infrastructure/database/seed-database';

export const runSeedDatabaseCli = async (): Promise<void> => {
  try {
    await runSeedDatabase();
  } catch (error) {
    Logger.error('Seed failed:', error);
    process.exit(1);
  }
};
