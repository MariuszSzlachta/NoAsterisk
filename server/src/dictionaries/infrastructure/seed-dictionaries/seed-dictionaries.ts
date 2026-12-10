import 'dotenv/config';
import { resolve } from 'path';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '@shared/infrastructure/database/schema';
import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { STUB_MAPPINGS } from '@dictionaries/infrastructure/dictionary-seed-mappings';
import { STUBS_DIRECTORY_RELATIVE_PATH } from '@dictionaries/infrastructure/dictionary-seed-data-directory';
import { processDictionarySeedMappings } from '@dictionaries/infrastructure/process-dictionary-seed-mappings';
import { readDictionarySeedValues } from '@dictionaries/infrastructure/read-dictionary-seed-values';

export const seedDictionaries = async (): Promise<void> => {
  if (process.env.NODE_ENV === 'production') {
    console.error(
      'ERROR: Dictionary seeding is disabled in production environment.',
    );
    process.exit(1);
  }

  const pool = new Pool({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    database: process.env.DB_NAME ?? 'budget',
    user: process.env.DB_USER ?? 'budget_app',
    password: process.env.DB_PASSWORD ?? '',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,
  });

  try {
    const db = drizzle(pool, { schema });

    const outcome = await processDictionarySeedMappings(
      STUB_MAPPINGS,
      async (mapping) => {
        const filePath = resolve(
          __dirname,
          STUBS_DIRECTORY_RELATIVE_PATH,
          mapping.file,
        );
        const values = readDictionarySeedValues(filePath);

        if (values === undefined) {
          console.warn(`WARN: Could not read ${mapping.file}, skipping.`);
          return undefined;
        }

        if (values.length === 0) {
          return undefined;
        }

        const rows = values.map((value) => {
          const entry = DictionaryEntry.create({ type: mapping.type, value });
          return {
            id: entry.id,
            type: entry.type,
            value: entry.value,
            createdAt: entry.createdAt,
          };
        });

        const result = await db
          .insert(schema.dictionaries)
          .values(rows)
          .onConflictDoNothing();

        const inserted = result.rowCount ?? 0;
        const skipped = rows.length - inserted;

        console.log(
          `[${mapping.type}] ${mapping.file}: ${String(inserted)} inserted, ${String(skipped)} skipped`,
        );

        return { inserted, skipped };
      },
    );

    console.log(
      `\nDone. Total inserted: ${String(outcome.inserted)}, skipped: ${String(outcome.skipped)}`,
    );
  } finally {
    await pool.end();
  }
};

void (async () => {
  try {
    await seedDictionaries();
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
})();
