import { runSeedDatabaseCli } from '@shared/infrastructure/database/seed-database-cli';
import '@shared/infrastructure/database/seed-database-cli-entry/seed-database-cli-entry';

jest.mock('@shared/infrastructure/database/seed-database-cli', () => ({
  runSeedDatabaseCli: jest.fn(),
}));

describe('database seed entrypoint', () => {
  it('starts the seed command once', () => {
    expect(runSeedDatabaseCli).toHaveBeenCalledTimes(1);
  });
});
