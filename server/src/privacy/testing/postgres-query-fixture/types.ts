import type { DrizzleDatabase } from '@shared/infrastructure/database/database.providers';

export interface PostgresQueryFixture {
  readonly database: DrizzleDatabase;
  readonly query: jest.Mock<
    Promise<{ rows: readonly unknown[] }>,
    [statement: { text: string }, parameters: readonly unknown[]]
  >;
}
