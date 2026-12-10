import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { runSeedDatabase } from '@shared/infrastructure/database/seed-database';

jest.mock('drizzle-orm/node-postgres', () => ({
  drizzle: jest.fn().mockReturnValue({
    select: jest.fn().mockReturnValue({
      from: jest.fn().mockReturnValue({
        where: jest.fn().mockResolvedValue([{ id: 'existing-admin' }]),
      }),
    }),
  }),
}));

describe('runSeedDatabase', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.mocked(drizzle).mockClear();
  });

  it('closes the pool and skips writes when the admin account already exists', async () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NODE_ENV: 'test',
      SEED_ADMIN_EMAIL: 'admin@example.test',
      SEED_ADMIN_PASSWORD: 'synthetic-password',
    });
    jest.spyOn(Pool.prototype, 'end').mockImplementation(() => undefined);

    await runSeedDatabase();

    expect(drizzle).toHaveBeenCalledTimes(1);
    expect(Pool.prototype.end).toHaveBeenCalledTimes(1);
  });
});
