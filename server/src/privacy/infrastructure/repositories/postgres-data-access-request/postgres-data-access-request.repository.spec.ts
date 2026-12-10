import { PostgresDataAccessRequestRepository } from '@privacy/infrastructure/repositories/postgres-data-access-request';
import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { PackageEffect } from '@privacy/domain/ports/data-access-request-repository/types';

describe('PostgresDataAccessRequestRepository', () => {
  const at = '2026-03-01T10:00:00.000Z';
  const audit = { at, action: 'Update' };

  const setup: () => {
    readonly repository: PostgresDataAccessRequestRepository;
    readonly query: ReturnType<typeof createPostgresQueryFixture>['query'];
    readonly request: DataAccessRequest;
    readonly id: string;
    readonly save: (
      packageEffect: PackageEffect,
      next?: DataAccessRequest,
    ) => ReturnType<PostgresDataAccessRequestRepository['save']>;
  } = () => {
    const { database, query } = createPostgresQueryFixture();
    const repository = new PostgresDataAccessRequestRepository(database);
    const request = openRequestFixture();
    const { id, version } = request.record;
    const transition = request.beginVerification();
    const save = (
      packageEffect: PackageEffect,
      next: DataAccessRequest = transition,
    ): ReturnType<PostgresDataAccessRequestRepository['save']> =>
      repository.save({
        request: next,
        expectedVersion: version,
        packageEffect,
        audit,
      });
    return { repository, query, request, id, save };
  };

  it('creates the case and audit atomically and rolls back if the audit fails', async () => {
    const { repository, query, request, id } = setup();
    await repository.create(request, audit);
    expect(query.mock.calls.map(([statement]) => statement.text)).toEqual([
      'begin',
      expect.stringContaining('insert into "privacy_data_access_requests"'),
      expect.stringContaining('insert into "privacy_data_access_audit"'),
      'commit',
    ]);
    expect(query.mock.calls[1]?.[1]).toContain(id);
    query.mockClear();
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockRejectedValueOnce(new Error('audit failed'));
    await expect(repository.create(request, audit)).rejects.toMatchObject({
      cause: { message: 'audit failed' },
    });
    expect(query.mock.lastCall?.[0].text).toBe('rollback');
  });

  it('scopes case, collection, package and receipt reads and handles absent rows', async () => {
    const { repository, query, request, id } = setup();
    await expect(repository.find(id)).resolves.toBeUndefined();
    await expect(
      repository.findRetainedCollection(id),
    ).resolves.toBeUndefined();
    await expect(repository.findPackage(id)).resolves.toBeUndefined();
    await expect(repository.findReceipt(id, 'key')).resolves.toBeUndefined();
    query.mockResolvedValueOnce({ rows: [[request.record]] });
    expect((await repository.find(id))?.record).toEqual(request.record);
    query
      .mockResolvedValueOnce({ rows: [[null]] })
      .mockResolvedValueOnce({ rows: [['protected']] });
    await expect(
      repository.findRetainedCollection(id),
    ).resolves.toBeUndefined();
    await expect(repository.findRetainedCollection(id)).resolves.toBe(
      'protected',
    );
    query.mockResolvedValueOnce({ rows: [[id, 3, 'sealed', at, null]] });
    await expect(repository.findPackage(id)).resolves.toMatchObject({
      revision: 3,
      encryptedPackage: 'sealed',
    });
    query.mockResolvedValueOnce({
      rows: [[id, 4, at, null, 'Update', 'key', null, 3, null]],
    });
    await expect(repository.findReceipt(id, 'key')).resolves.toMatchObject({
      action: 'Update',
      idempotencyKey: 'key',
    });
    expect(
      query.mock.calls.every(([, parameters]) => parameters.includes(id)),
    ).toBe(true);
    expect(query.mock.calls[2]?.[0].text).toContain('clock_timestamp()');
  });

  it('looks up an accepted generation for exactly one case version', async () => {
    const { repository, query, id } = setup();
    await expect(
      repository.findGenerationReceipt(id, 3),
    ).resolves.toBeUndefined();
    query.mockResolvedValueOnce({
      rows: [[id, 4, at, null, 'PreparePackage', 'key', null, 4, null, 3]],
    });
    await expect(
      repository.findGenerationReceipt(id, 3),
    ).resolves.toMatchObject({ generationVersion: 3, packageRevision: 4 });
    expect(query.mock.lastCall?.[1]).toEqual([id, 3]);
  });

  it('does not apply effects or write on version conflict or unavailable package', async () => {
    const { query, id, save } = setup();
    await expect(save({ kind: 'Remove' })).resolves.toBe(false);
    expect(query.mock.calls.map(([statement]) => statement.text)).toEqual([
      'begin',
      expect.stringContaining('for update'),
      'commit',
    ]);
    query.mockClear();
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [[id]] });
    await expect(save({ kind: 'Require', revision: 3 })).resolves.toBe(false);
    expect(query.mock.calls.map(([statement]) => statement.text)).toEqual([
      'begin',
      expect.stringContaining('for update'),
      expect.stringContaining('clock_timestamp()'),
      'commit',
    ]);
  });

  it.each<PackageEffect>([
    { kind: 'Keep' },
    { kind: 'Remove' },
    { kind: 'Revoke' },
    {
      kind: 'Replace',
      package: {
        revision: 3,
        encryptedPackage: 'sealed',
        expiresAt: new Date(at),
      },
    },
    { kind: 'Grant', revision: 3, digest: 'digest' },
    { kind: 'Require', revision: 3 },
    { kind: 'CheckGrant', revision: 3, digest: 'digest' },
  ])('commits the case and audit with package effect $kind', async (effect) => {
    const { query, id, save } = setup();
    query.mockResolvedValue({ rows: [[id]] });
    await expect(save(effect)).resolves.toBe(true);
    const issued = query.mock.calls.map(([statement]) => statement.text);
    expect(issued).toEqual(
      expect.arrayContaining([
        'begin',
        expect.stringContaining('update "privacy_data_access_requests"'),
        expect.stringContaining('insert into "privacy_data_access_audit"'),
        'commit',
      ]),
    );
    expect(issued.at(-1)).toBe('commit');
    const packageQueries = query.mock.calls.filter(([statement]) =>
      statement.text.includes('"privacy_data_access_packages"'),
    );
    const queriesPerEffect: Record<PackageEffect['kind'], number> = {
      Keep: 0,
      Replace: 2,
      Remove: 1,
      Revoke: 1,
      Grant: 1,
      Require: 1,
      CheckGrant: 1,
    };
    const expectedCount = queriesPerEffect[effect.kind];
    expect(packageQueries).toHaveLength(expectedCount);
    expect(packageQueries.every(([, params]) => params.includes(id))).toBe(
      true,
    );
  });

  it('minimizes a closed case and removes its evidence in the same commit', async () => {
    const { query, request, id, save } = setup();
    query.mockResolvedValue({ rows: [[id]] });
    const revision = 4;
    const digest = 'a'.repeat(64);
    const closed = request
      .beginVerification()
      .verify({
        kind: 'Unconfirmed',
        method: 'OperatorVerified',
        evidenceRef: 'evidence',
        recipientRef: 'recipient',
      })
      .review({
        decision: { kind: 'Refused', reason: 'Reason' },
        revision,
        digest,
      })
      .approve({ revision, digest, operatorId: 'operator', at })
      .deliver({
        revision,
        at,
        recipientRef: 'recipient',
        evidenceRef: 'delivery',
      })
      .close(at);
    await expect(save({ kind: 'Remove' }, closed)).resolves.toBe(true);
    const issued = query.mock.calls.map(([statement]) => statement.text);
    expect(issued).toEqual([
      'begin',
      expect.stringContaining('for update'),
      expect.stringContaining('delete from "privacy_data_access_packages"'),
      expect.stringContaining('update "privacy_data_access_requests"'),
      expect.stringContaining('delete from "privacy_data_access_audit"'),
      'commit',
    ]);
    expect(query.mock.calls[3]?.[1]).toContain(null);
  });

  it('purges only expired rows according to database time', async () => {
    const { query, repository } = setup();
    await repository.purgeExpired();
    expect(query.mock.calls.map(([statement]) => statement.text)).toEqual([
      expect.stringContaining('"purge_at" <= clock_timestamp()'),
      expect.stringContaining('"expires_at" <= clock_timestamp()'),
    ]);
  });
});
