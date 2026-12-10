export const createValidPostgresTestEnvironment = (): NodeJS.ProcessEnv => ({
  POSTGRES_TEST_DATABASE_NAME:
    'budget_integration_0123456789abcdef0123456789abcdef_test',
  POSTGRES_TEST_DATABASE_PORT: '54321',
  POSTGRES_TEST_DATABASE_USER: 'budget_test',
  POSTGRES_TEST_DATABASE_PASSWORD: 'ephemeral-password',
});
