import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import type { PostgresTestConnection } from '@shared/testing/postgres-test-connection/postgres-test-connection';
import {
  privacyDataAccessPackages,
  privacyDataAccessRequests,
} from '@shared/infrastructure/database/schema';
import { PostgresDataAccessRequestRepository } from '@privacy/infrastructure/repositories/postgres-data-access-request';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('Privacy case storage against migrated PostgreSQL', () => {
  let connection: PostgresTestConnection;
  let closeConnection: (() => Promise<void>) | undefined;
  let repository: PostgresDataAccessRequestRepository;

  beforeAll(async () => {
    connection = await createPostgresTestConnection();
    closeConnection = () => connection.pool.end();
    repository = new PostgresDataAccessRequestRepository(connection.database);
  });

  afterAll(async () => {
    await closeConnection?.();
  });

  it('accepts one concurrent revision, rolls back a failed audit and removes expired packages', async () => {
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
      await expect(repository.save(replacement)).rejects.toThrow();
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
    }
  });
});
