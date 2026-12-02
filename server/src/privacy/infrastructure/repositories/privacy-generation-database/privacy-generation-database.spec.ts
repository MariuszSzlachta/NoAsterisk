import { Pool } from 'pg';
import { PrivacyGenerationDatabase } from '@privacy/infrastructure/repositories/privacy-generation-database';

describe('PrivacyGenerationDatabase', () => {
  it('reserves separate bounded connections and reuses the configured credentials', async () => {
    const mainPool = new Pool({
      host: 'fake.example.test',
      password: 'synthetic',
      max: 1,
    });
    const connection = new PrivacyGenerationDatabase(mainPool);
    const lockPool = connection.database.$client;
    expect(lockPool).not.toBe(mainPool);
    expect(lockPool.options).toMatchObject({
      host: 'fake.example.test',
      max: 4,
    });
    expect(lockPool.options.password).toBe('synthetic');
    const end = jest.spyOn(lockPool, 'end');
    await connection.onApplicationShutdown();
    expect(end).toHaveBeenCalledTimes(1);
    await mainPool.end();
  });
});
