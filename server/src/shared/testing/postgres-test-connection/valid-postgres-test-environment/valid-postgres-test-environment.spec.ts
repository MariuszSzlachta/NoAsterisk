import { describe, expect, it } from '@jest/globals';

import { createValidPostgresTestEnvironment } from '@shared/testing/postgres-test-connection/valid-postgres-test-environment';

describe('createValidPostgresTestEnvironment', () => {
  it('returns deterministic isolated connection settings', () => {
    expect(createValidPostgresTestEnvironment()).toEqual({
      POSTGRES_TEST_DATABASE_NAME:
        'budget_integration_0123456789abcdef0123456789abcdef_test',
      POSTGRES_TEST_DATABASE_PORT: '54321',
      POSTGRES_TEST_DATABASE_USER: 'budget_test',
      POSTGRES_TEST_DATABASE_PASSWORD: 'ephemeral-password',
    });
  });
});
