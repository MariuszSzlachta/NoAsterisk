import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';

describe('createPostgresTestConnection', () => {
  it('requires an explicitly configured integration-test database', async () => {
    await expect(createPostgresTestConnection({})).rejects.toThrow(
      'POSTGRES_TEST_DATABASE_NAME is required; run integration tests through npm run test:integration',
    );
  });
});
