import { postgresTestDatabaseNamePattern } from '@shared/testing/postgres-test-connection/database-name';
import { readRequiredEnvironmentVariable } from '@shared/testing/postgres-test-connection/read-required-environment-variable';
import type { PostgresTestEnvironment } from '@shared/testing/postgres-test-connection/types';

export const readPostgresTestEnvironment = (
  environment: NodeJS.ProcessEnv,
): PostgresTestEnvironment => {
  const databaseName = readRequiredEnvironmentVariable(
    environment,
    'POSTGRES_TEST_DATABASE_NAME',
  );
  if (!postgresTestDatabaseNamePattern.test(databaseName)) {
    throw new Error(
      'POSTGRES_TEST_DATABASE_NAME must match budget_integration_<32 lowercase hex characters>_test',
    );
  }

  const portValue = readRequiredEnvironmentVariable(
    environment,
    'POSTGRES_TEST_DATABASE_PORT',
  );
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error(
      'POSTGRES_TEST_DATABASE_PORT must be an integer between 1 and 65535',
    );
  }

  return {
    databaseName,
    port,
    user: readRequiredEnvironmentVariable(
      environment,
      'POSTGRES_TEST_DATABASE_USER',
    ),
    password: readRequiredEnvironmentVariable(
      environment,
      'POSTGRES_TEST_DATABASE_PASSWORD',
    ),
  };
};
