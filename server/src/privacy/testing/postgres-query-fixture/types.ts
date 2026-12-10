import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';

export type PostgresQueryValue =
  | string
  | number
  | boolean
  | bigint
  | null
  | undefined
  | object;

export interface PostgresQueryFixture {
  readonly database: DrizzleDatabase;
  readonly query: jest.Mock<
    Promise<{ readonly rows: readonly object[] }>,
    [
      statement: { readonly text: string },
      parameters: readonly PostgresQueryValue[],
    ]
  >;
}
