interface PostgresTestEnvironmentPatterns {
  readonly databaseName: RegExp;
  readonly databasePort: RegExp;
}

export const postgresTestEnvironmentPatterns: PostgresTestEnvironmentPatterns =
  {
    databaseName: /POSTGRES_TEST_DATABASE_NAME/,
    databasePort: /POSTGRES_TEST_DATABASE_PORT/,
  };
