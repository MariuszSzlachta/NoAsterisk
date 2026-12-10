import { createValidPostgresTestEnvironment } from '@shared/testing/postgres-test-connection/valid-postgres-test-environment';
import { readPostgresTestEnvironment } from '@shared/testing/postgres-test-connection/read-postgres-test-environment';
import { postgresTestEnvironmentPatterns } from '@shared/testing/postgres-test-connection/postgres-test-environment-patterns';

describe('readPostgresTestEnvironment', () => {
  it('should read an explicitly isolated database configuration', () => {
    expect(
      readPostgresTestEnvironment(createValidPostgresTestEnvironment()),
    ).toEqual({
      databaseName: 'budget_integration_0123456789abcdef0123456789abcdef_test',
      port: 54_321,
      user: 'budget_test',
      password: 'ephemeral-password',
    });
  });

  it.each([
    undefined,
    '',
    'budget',
    'budget_integration_0123456789ABCDEF0123456789ABCDEF_test',
    'budget_integration_0123456789abcdef_test',
  ])('should reject a missing or unsafe database name: %s', (databaseName) => {
    const environment = {
      ...createValidPostgresTestEnvironment(),
      POSTGRES_TEST_DATABASE_NAME: databaseName,
    };

    expect(() => readPostgresTestEnvironment(environment)).toThrow(
      postgresTestEnvironmentPatterns.databaseName,
    );
  });

  it.each(['', '0', '65536', 'not-a-port'])(
    'should reject an invalid database port: %s',
    (port) => {
      expect(() =>
        readPostgresTestEnvironment({
          ...createValidPostgresTestEnvironment(),
          POSTGRES_TEST_DATABASE_PORT: port,
        }),
      ).toThrow(postgresTestEnvironmentPatterns.databasePort);
    },
  );

  it.each(['POSTGRES_TEST_DATABASE_USER', 'POSTGRES_TEST_DATABASE_PASSWORD'])(
    'should require %s',
    (name) => {
      expect(() =>
        readPostgresTestEnvironment({
          ...createValidPostgresTestEnvironment(),
          [name]: undefined,
        }),
      ).toThrow(name);
    },
  );
});
