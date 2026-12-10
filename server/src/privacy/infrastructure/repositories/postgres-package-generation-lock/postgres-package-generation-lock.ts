import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { createPackageGenerationLockKey } from '@privacy/infrastructure/repositories/package-generation-lock-key';
import type { PackageGenerationLockPort } from '@privacy/domain/ports/package-generation-lock';
import { PrivacyGenerationDatabase } from '@privacy/infrastructure/repositories/privacy-generation-database';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';

@Injectable()
export class PostgresPackageGenerationLock implements PackageGenerationLockPort {
  constructor(
    @Inject(PrivacyGenerationDatabase)
    private readonly connection: { readonly database: DrizzleDatabase },
  ) {}

  async isActive(caseId: string, version: number): Promise<boolean> {
    const key = createPackageGenerationLockKey(caseId, version);
    // PostgreSQL exposes the two unsigned 32-bit halves of a bigint advisory key in pg_locks.
    const result = await this.connection.database.execute<{
      readonly active: boolean;
    }>(
      sql`with generation as (select hashtextextended(${key}, 0) as key)
        select exists (
          select 1 from pg_locks cross join generation
          where locktype = 'advisory' and granted and objsubid = 1
            and database = (select oid from pg_database where datname = current_database())
            and classid::bigint = ((generation.key >> 32) & 4294967295)
            and objid::bigint = (generation.key & 4294967295)
        ) as active`,
    );
    return result.rows[0]?.active === true;
  }

  run<TResult extends object>(
    caseId: string,
    version: number,
    generate: () => Promise<TResult>,
  ): Promise<TResult | undefined> {
    const key = createPackageGenerationLockKey(caseId, version);
    return this.connection.database.transaction(async (transaction) => {
      const result = await transaction.execute<{ readonly acquired: boolean }>(
        sql`select pg_try_advisory_xact_lock(hashtextextended(${key}, 0)) as acquired`,
      );
      if (result.rows[0]?.acquired !== true) {
        return undefined;
      }

      return generate();
    });
  }
}
