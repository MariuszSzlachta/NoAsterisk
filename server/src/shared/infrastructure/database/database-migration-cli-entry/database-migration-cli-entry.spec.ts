import { runDatabaseMigrationCli } from '@shared/infrastructure/database/database-migration-cli';
import '@shared/infrastructure/database/database-migration-cli-entry/database-migration-cli-entry';

jest.mock('@shared/infrastructure/database/database-migration-cli', () => ({
  runDatabaseMigrationCli: jest.fn(),
}));

describe('database migration entrypoint', () => {
  it('starts the database migration command once', () => {
    expect(runDatabaseMigrationCli).toHaveBeenCalledTimes(1);
  });
});
