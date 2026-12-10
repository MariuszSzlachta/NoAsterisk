import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, isNull, lte, sql } from 'drizzle-orm';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import {
  privacyDataAccessAudit as audit,
  privacyDataAccessPackages as packages,
  privacyDataAccessRequests as cases,
} from '@shared/infrastructure/database/schema';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { DataAccessRequestRepositoryPort } from '@privacy/domain/ports/data-access-request-repository';
import type {
  DataAccessAuditEntry,
  DataAccessRequestWrite,
  StoredDataAccessPackage,
} from '@privacy/domain/ports/data-access-request-repository/types';
import { mapAccessRequestWrite } from '@privacy/infrastructure/mappers/map-access-request-write';
import { mapAccessRequestRow } from '@privacy/infrastructure/mappers/map-access-request-row';
import { mapAccessAuditWrite } from '@privacy/infrastructure/mappers/map-access-audit-write';
import { mapAccessAuditRow } from '@privacy/infrastructure/mappers/map-access-audit-row';
import { mapAccessPackageRow } from '@privacy/infrastructure/mappers/map-access-package-row';
import { applyPackageEffect } from '@privacy/infrastructure/operations/apply-package-effect';

@Injectable()
export class PostgresDataAccessRequestRepository implements DataAccessRequestRepositoryPort {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDatabase) {}

  async create(
    request: DataAccessRequest,
    entry: DataAccessAuditEntry,
  ): Promise<void> {
    const row = mapAccessRequestWrite(request);
    await this.db.transaction(async (tx) => {
      await tx.insert(cases).values(row);
      await tx
        .insert(audit)
        .values(mapAccessAuditWrite(row.id, row.version, entry));
    });
  }

  async findRetainedCollection(id: string): Promise<string | undefined> {
    const [row] = await this.db
      .select({ value: cases.retainedCollection })
      .from(cases)
      .where(and(eq(cases.id, id), isNull(cases.purgeAt)));
    return row?.value ?? undefined;
  }

  async find(id: string): Promise<DataAccessRequest | undefined> {
    const [row] = await this.db
      .select({ record: cases.record })
      .from(cases)
      .where(and(eq(cases.id, id), isNull(cases.purgeAt)));
    return row && mapAccessRequestRow(row.record);
  }

  async findPackage(id: string): Promise<StoredDataAccessPackage | undefined> {
    const [row] = await this.db
      .select()
      .from(packages)
      .where(
        and(
          eq(packages.requestId, id),
          gt(packages.expiresAt, sql`clock_timestamp()`),
        ),
      );
    return row && mapAccessPackageRow(row);
  }

  async findReceipt(
    id: string,
    key: string,
  ): Promise<DataAccessAuditEntry | undefined> {
    const [row] = await this.db
      .select()
      .from(audit)
      .where(and(eq(audit.requestId, id), eq(audit.idempotencyKey, key)));
    return row && mapAccessAuditRow(row);
  }

  async findGenerationReceipt(
    id: string,
    version: number,
  ): Promise<DataAccessAuditEntry | undefined> {
    const [row] = await this.db
      .select()
      .from(audit)
      .where(
        and(eq(audit.requestId, id), eq(audit.generationVersion, version)),
      );
    return row && mapAccessAuditRow(row);
  }

  async save(write: DataAccessRequestWrite): Promise<boolean> {
    const row = mapAccessRequestWrite(write.request);
    const predicate = and(
      eq(cases.id, row.id),
      eq(cases.version, write.expectedVersion),
      isNull(cases.purgeAt),
    );
    return this.db.transaction(async (tx) => {
      const [current] = await tx
        .select({ id: cases.id })
        .from(cases)
        .where(predicate)
        .for('update');
      if (current === undefined) {
        return false;
      }

      const appliedPackageEffect = await applyPackageEffect(
        tx,
        row.id,
        write.packageEffect,
      );
      if (!appliedPackageEffect) {
        return false;
      }

      await tx
        .update(cases)
        .set({
          ...row,
          retainedCollection:
            row.purgeAt === undefined ? write.retainedCollection : null,
        })
        .where(predicate);
      if (row.purgeAt !== undefined) {
        await tx.delete(audit).where(eq(audit.requestId, row.id));
        return true;
      }

      await tx
        .insert(audit)
        .values(mapAccessAuditWrite(row.id, row.version, write.audit));
      return true;
    });
  }

  async purgeExpired(): Promise<void> {
    await this.db
      .delete(cases)
      .where(lte(cases.purgeAt, sql`clock_timestamp()`));
    await this.db
      .delete(packages)
      .where(lte(packages.expiresAt, sql`clock_timestamp()`));
  }
}
