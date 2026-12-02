import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import type { PostgresQueryFixture } from '@privacy/testing/postgres-query-fixture/types';

export const createPostgresQueryFixture = (): PostgresQueryFixture => {
  const client = new Client();
  const query = jest
    .fn<
      ReturnType<PostgresQueryFixture['query']>,
      Parameters<PostgresQueryFixture['query']>
    >()
    .mockResolvedValue({ rows: [] });
  Object.defineProperty(client, 'query', { value: query });
  return { database: drizzle(client, { schema }), query };
};
