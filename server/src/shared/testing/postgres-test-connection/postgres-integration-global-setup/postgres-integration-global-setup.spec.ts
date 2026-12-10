import { afterEach, describe, expect, it, jest } from '@jest/globals';

import * as postgresTestEnvironment from '@shared/testing/postgres-test-connection/read-postgres-test-environment';
import { postgresIntegrationGlobalSetup } from '@shared/testing/postgres-test-connection/postgres-integration-global-setup';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('postgresIntegrationGlobalSetup', () => {
  it('validates the process environment for the Jest integration setup', () => {
    const testPostgresEnvironment = {
      databaseName: 'budget_integration_0123456789abcdef0123456789abcdef_test',
      port: 54_321,
      user: 'budget_test',
      password: 'ephemeral-password',
    };
    const readEnvironment = jest
      .spyOn(postgresTestEnvironment, 'readPostgresTestEnvironment')
      .mockReturnValue(testPostgresEnvironment);

    postgresIntegrationGlobalSetup();

    expect(readEnvironment).toHaveBeenCalledWith(process.env);
  });
});
