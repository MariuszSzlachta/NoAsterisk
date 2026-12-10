import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { eq, inArray, sql } from 'drizzle-orm';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import type { PostgresTestConnection } from '@shared/testing/postgres-test-connection/types';
import {
  privacyDataAccessPackages,
  privacyDataAccessRequests,
} from '@shared/infrastructure/database/schema';
import { PostgresDataAccessRequestRepository } from '@privacy/infrastructure/repositories/postgres-data-access-request';
import { PrivacyPackageCleanup } from '@privacy/infrastructure/maintenance/privacy-package-cleanup';
import { PurgeExpiredDataAccessHandler } from '@privacy/application/commands/purge-expired-data-access';
import { DATA_ACCESS_REQUEST_REPOSITORY } from '@privacy/domain/ports/data-access-request-repository';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('Privacy case storage against migrated PostgreSQL', () => {
  it('removes overdue cases and packages during application startup', async () => {
    const connection = await createPostgresTestConnection();
    const expiredCase = randomUUID();
    const retainedCase = randomUUID();
    const ids = [expiredCase, retainedCase];
    const moduleRef = await Test.createTestingModule({
      providers: [
        PrivacyPackageCleanup,
        PurgeExpiredDataAccessHandler,
        { provide: DRIZZLE, useValue: connection.database },
        {
          provide: DATA_ACCESS_REQUEST_REPOSITORY,
          useClass: PostgresDataAccessRequestRepository,
        },
      ],
    }).compile();

    try {
      await connection.database.insert(privacyDataAccessRequests).values([
        {
          id: expiredCase,
          version: 1,
          record: {},
          purgeAt: sql`clock_timestamp() - interval '1 minute'`,
        },
        {
          id: retainedCase,
          version: 1,
          record: {},
          purgeAt: sql`clock_timestamp() + interval '1 day'`,
        },
      ]);
      await connection.database.insert(privacyDataAccessPackages).values({
        requestId: retainedCase,
        revision: 1,
        encryptedPackage: 'synthetic ciphertext',
        expiresAt: sql`clock_timestamp() - interval '1 minute'`,
      });

      await moduleRef.init();

      const cases = await connection.database
        .select({ id: privacyDataAccessRequests.id })
        .from(privacyDataAccessRequests)
        .where(inArray(privacyDataAccessRequests.id, ids));
      const packages = await connection.database
        .select({ id: privacyDataAccessPackages.requestId })
        .from(privacyDataAccessPackages)
        .where(inArray(privacyDataAccessPackages.requestId, ids));
      expect(cases).toEqual([{ id: retainedCase }]);
      expect(packages).toEqual([]);
    } finally {
      await moduleRef.close();
      await connection.database
        .delete(privacyDataAccessRequests)
        .where(inArray(privacyDataAccessRequests.id, ids));
      await connection.pool.end();
    }
  });

  it('accepts one concurrent revision, rolls back a failed audit and removes expired packages', async () => {
    const connection: PostgresTestConnection =
      await createPostgresTestConnection();
    const repository = new PostgresDataAccessRequestRepository(
      connection.database,
    );
    const request = openRequestFixture();
    const { id, version, openedAt: at } = request.record;
    const receiptKey = randomUUID();
    await repository.create(request, { action: 'Opened', at });
    try {
      const updated = request.beginVerification();
      const write = {
        request: updated,
        expectedVersion: version,
        audit: { action: 'BeginVerification', at, idempotencyKey: receiptKey },
        packageEffect: { kind: 'Keep' },
      } satisfies Parameters<PostgresDataAccessRequestRepository['save']>[0];
      const results = await Promise.all([
        repository.save(write),
        repository.save(write),
      ]);
      expect(results.filter(Boolean)).toHaveLength(1);
      expect(await repository.findReceipt(id, receiptKey)).toMatchObject({
        action: 'BeginVerification',
      });
      const verified = updated.verify({
        kind: 'Verified',
        method: 'OperatorVerified',
        evidenceRef: 'evidence',
        recipientRef: 'recipient',
      });
      const expiring = {
        revision: 3,
        expiresAt: new Date(0),
        encryptedPackage: 'expired ciphertext',
      };
      const replacement = {
        request: verified,
        expectedVersion: updated.record.version,
        audit: { action: 'Verify', at, idempotencyKey: receiptKey },
        packageEffect: { kind: 'Replace', package: expiring },
      } satisfies Parameters<PostgresDataAccessRequestRepository['save']>[0];
      await expect(repository.save(replacement)).rejects.toMatchObject({
        cause: {
          code: '23505',
          constraint: 'privacy_data_access_audit_idempotency_idx',
        },
      });
      const packagesAfterRollback = await connection.database
        .select({ requestId: privacyDataAccessPackages.requestId })
        .from(privacyDataAccessPackages)
        .where(eq(privacyDataAccessPackages.requestId, id));
      expect(packagesAfterRollback).toEqual([]);
      expect((await repository.find(id))?.record).toEqual(updated.record);
      const active = {
        ...expiring,
        expiresAt: new Date(Date.now() + 60_000),
        encryptedPackage: 'active ciphertext',
      };
      const freshReceipt = {
        action: 'Verify',
        at,
        idempotencyKey: randomUUID(),
      };
      await expect(
        repository.save({
          ...replacement,
          audit: freshReceipt,
          packageEffect: { kind: 'Replace', package: active },
        }),
      ).resolves.toBe(true);
      expect(await repository.findPackage(id)).toMatchObject(active);
      const assessed = verified.assess({
        source: 'Mail',
        outcome: 'NoMatch',
        evidenceRef: 'mail-check',
        checkedAt: at,
        searchedFrom: request.record.receivedAt,
        searchedThrough: request.record.receivedAt,
      });
      await expect(
        repository.save({
          request: assessed,
          expectedVersion: verified.record.version,
          audit: { action: 'AssessSource', at },
          packageEffect: { kind: 'Replace', package: expiring },
        }),
      ).resolves.toBe(true);
      await repository.purgeExpired();
      const packagesAfterPurge = await connection.database
        .select({ requestId: privacyDataAccessPackages.requestId })
        .from(privacyDataAccessPackages)
        .where(eq(privacyDataAccessPackages.requestId, id));
      expect(packagesAfterPurge).toEqual([]);
      await expect(repository.findPackage(id)).resolves.toBeUndefined();
      expect((await repository.find(id))?.record.version).toBe(
        assessed.record.version,
      );
    } finally {
      await connection.database
        .delete(privacyDataAccessRequests)
        .where(eq(privacyDataAccessRequests.id, id));
      await connection.pool.end();
    }
  });
});
