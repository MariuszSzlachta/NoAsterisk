import { runSeedDatabase } from '@shared/infrastructure/database/seed-database';
import { runSeedDatabaseCli } from '@shared/infrastructure/database/seed-database-cli';

jest.mock('@shared/infrastructure/database/seed-database', () => ({
  runSeedDatabase: jest.fn().mockResolvedValue(undefined),
}));

describe('runSeedDatabaseCli', () => {
  afterEach(() => {
    jest.mocked(runSeedDatabase).mockClear();
  });

  it('runs the seed operation once', async () => {
    await runSeedDatabaseCli();

    expect(runSeedDatabase).toHaveBeenCalledTimes(1);
  });
});
