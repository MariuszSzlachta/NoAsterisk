import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { DATABASE_POOL } from '@shared/infrastructure/database/database.tokens';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import * as schema from '@shared/infrastructure/database/schema';

@Injectable()
export class PrivacyGenerationDatabase implements OnApplicationShutdown {
  readonly database: DrizzleDatabase & { readonly $client: Pool };

  constructor(@Inject(DATABASE_POOL) mainPool: Pool) {
    // A generation lock holds a connection while the normal pool reads the data
    // and saves the copy. A separate bounded pool keeps those writes moving.
    const maxConcurrentLockConnections = 4;
    const pool = new Pool({
      ...mainPool.options,
      password: mainPool.options.password,
      max: maxConcurrentLockConnections,
    });
    this.database = drizzle(pool, { schema });
  }

  async onApplicationShutdown(): Promise<void> {
    await this.database.$client.end();
  }
}
