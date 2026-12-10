jest.mock('dotenv/config', () => ({}));
jest.mock('fs', () => ({
  readFileSync: jest.fn(() => '["seed-value"]'),
}));
jest.mock('pg', () => ({
  Pool: jest.fn().mockImplementation(() => ({
    end: jest.fn().mockResolvedValue(undefined),
  })),
}));
jest.mock('drizzle-orm/node-postgres', () => ({
  drizzle: jest.fn(() => ({
    insert: jest.fn(() => ({
      values: jest.fn(() => ({
        onConflictDoNothing: jest.fn().mockResolvedValue({ rowCount: 1 }),
      })),
    })),
  })),
}));

import { readFileSync } from 'fs';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import '@dictionaries/infrastructure/seed-dictionaries/seed-dictionaries';

describe('seedDictionaries', () => {
  it('loads each configured seed file and opens the database pool', async () => {
    await new Promise<void>((resolveNextTurn) => setImmediate(resolveNextTurn));

    expect(readFileSync).toHaveBeenCalledTimes(6);
    expect(Pool).toHaveBeenCalledTimes(1);
    expect(drizzle).toHaveBeenCalledTimes(1);
  });
});
