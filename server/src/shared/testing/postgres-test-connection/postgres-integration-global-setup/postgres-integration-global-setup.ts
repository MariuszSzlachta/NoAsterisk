import { readPostgresTestEnvironment } from '@shared/testing/postgres-test-connection/read-postgres-test-environment';

export const postgresIntegrationGlobalSetup = (): void => {
  readPostgresTestEnvironment(process.env);
};
