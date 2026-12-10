import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '@auth/domain/ports/user.repository';
import { TOKEN_PORT, type TokenPort } from '@auth/domain/ports/token';
import { InMemoryUserRepository } from '@auth/infrastructure/in-memory-user.repository';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { DATA_ACCESS_REQUEST_REPOSITORY } from '@privacy/domain/ports/data-access-request-repository';
import { PrivacyGenerationDatabase } from '@privacy/infrastructure/repositories/privacy-generation-database';
import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';
import { createDataAccessCommandFixture } from '@privacy/testing/data-access-command-fixture';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('Privacy data access over HTTP', () => {
  const operatorId = randomUUID();
  const workspaceId = randomUUID();
  const fixture = createDataAccessCommandFixture();
  const operatorRoute = '/api/operator/privacy/data-access-requests';
  const deliveryRoute = '/api/privacy/data-access-delivery';
  const config = {
    ...process.env,
    JWT_SECRET: 'privacy-e2e-synthetic-token-secret',
    JWT_REFRESH_SECRET: 'privacy-e2e-synthetic-refresh-secret',
    PERSISTENCE_MODE: 'postgres',
    PRIVACY_DATA_ACCESS_ENABLED: 'true',
    VAULT_INFRASTRUCTURE_KEY_BASE64: Buffer.alloc(32, 8).toString('base64'),
    PRIVACY_OPERATOR_IDS: operatorId,
    PRIVACY_PACKAGE_KEY: Buffer.alloc(32, 7).toString('base64url'),
  };
  const contextPromise = (async () => {
    jest.replaceProperty(process, 'env', config);
    const { AppModule } = await import('@server/app.module');
    const { database, query } = createPostgresQueryFixture();
    query.mockResolvedValue({ rows: [{ acquired: true }] });
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DRIZZLE)
      .useValue(database)
      .overrideProvider(PrivacyGenerationDatabase)
      .useValue({ database })
      .overrideProvider(USER_REPOSITORY)
      .useValue(new InMemoryUserRepository())
      .overrideProvider(DATA_ACCESS_REQUEST_REPOSITORY)
      .useValue(fixture.repository)
      .compile();

    const accounts = moduleRef.get<UserRepository>(USER_REPOSITORY);
    const tokens = moduleRef.get<TokenPort>(TOKEN_PORT);
    const operator = new User(
      operatorId,
      'operator@example.test',
      'synthetic',
      UserRole.Superuser,
      workspaceId,
      new Date(),
    );
    const outsider = new User(
      randomUUID(),
      'outsider@example.test',
      'synthetic',
      UserRole.Superuser,
      workspaceId,
      new Date(),
    );
    await Promise.all([accounts.save(operator), accounts.save(outsider)]);
    const operatorToken = tokens.sign({
      sub: operator.id,
      role: operator.role,
      workspaceId,
      tokenVersion: 0,
    });
    const outsiderToken = tokens.sign({
      sub: outsider.id,
      role: outsider.role,
      workspaceId,
      tokenVersion: 0,
    });
    const app: INestApplication<App> = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    return {
      app,
      http: request(app.getHttpServer()),
      databaseQuery: query,
      operatorToken,
      outsiderToken,
    };
  })();

  afterAll(async () => {
    await (await contextPromise).app.close();
    jest.restoreAllMocks();
  });

  it('runs retention cleanup while starting the HTTP application', async () => {
    await contextPromise;

    expect(fixture.repository.purgeExpired).toHaveBeenCalledTimes(1);
  });

  it('uses the real JWT guard, operator allowlist, UUID validation and schema validation', async () => {
    const { http, operatorToken, outsiderToken } = await contextPromise;
    await http.get(`${operatorRoute}/${randomUUID()}`).expect(401);
    await http
      .get(`${operatorRoute}/${randomUUID()}`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .expect(403);
    await http
      .get(`${operatorRoute}/invalid`)
      .set('Authorization', `Bearer ${operatorToken}`)
      .expect(400);
    await http
      .post(operatorRoute)
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({ subjectRef: 'invalid@example.test' })
      .expect(400);
  });

  it('opens, reviews and delivers only the approved package without a recipient account', async () => {
    const { http, databaseQuery, operatorToken } = await contextPromise;
    const operator = { Authorization: `Bearer ${operatorToken}` };
    const storage = fixture.repository;
    const receivedAt = '2026-03-01T10:00:00.000Z';
    const intake = {
      receivedAt,
      channel: 'Other',
      subjectRef: 'subject-ref',
      requesterRef: 'requester-ref',
      scope: ['Mail'],
    };
    await http
      .post(operatorRoute)
      .set(operator)
      .send(intake)
      .expect(201)
      .expect('Cache-Control', 'no-store');
    const opened = storage.create.mock.lastCall?.[0];
    if (opened === undefined) {
      throw new Error('Expected to open the request');
    }

    const { id } = opened.record;
    const path = `${operatorRoute}/${id}`;
    storage.find.mockResolvedValue(opened);
    await http
      .get(path)
      .set(operator)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ state: 'Received', receivedAt });
        expect(body).not.toHaveProperty('requesterRef');
      });
    const advance = async (
      version: number,
      update: object,
    ): Promise<ReturnType<typeof openRequestFixture>['record']> => {
      await http
        .post(`${path}/updates`)
        .set(operator)
        .send({ expectedVersion: version, update })
        .expect(200);
      const next = storage.save.mock.lastCall?.[0].request;
      if (next === undefined) {
        throw new Error('Expected to persist the transition');
      }

      storage.find.mockResolvedValue(next);
      return next.record;
    };
    await http
      .post(`${path}/updates`)
      .set(operator)
      .send({ expectedVersion: 99, update: { action: 'BeginVerification' } })
      .expect(409);
    const verifying = await advance(1, { action: 'BeginVerification' });
    const collected = await advance(verifying.version, {
      action: 'Verify',
      verification: {
        kind: 'Verified',
        method: 'OperatorVerified',
        evidenceRef: 'check-ref',
        recipientRef: 'recipient',
      },
    });
    const assessed = await advance(collected.version, {
      action: 'AssessSource',
      assessment: {
        source: 'Mail',
        outcome: 'Unresolved',
        checkedAt: new Date().toISOString(),
        searchedFrom: receivedAt,
        searchedThrough: receivedAt,
        evidenceRef: 'mail-check',
        limitation: 'Archive unavailable',
      },
    });
    const disclosures = {
      confirmation: 'Undetermined',
      purposes: [],
      categories: [],
      recipients: [],
      retention: [],
      rights: 'Access and correction',
      complaintAndRemedy: 'Complaint',
      origins: [],
      automatedDecisions: 'None',
      transferSafeguards: 'None',
    };
    const prepare = {
      expectedVersion: assessed.version,
      idempotencyKey: randomUUID(),
      disclosure: disclosures,
      extracts: [],
    };
    await http.get(`${path}/package-generation/-1`).set(operator).expect(400);
    databaseQuery.mockResolvedValueOnce({ rows: [{ active: true }] });
    await http
      .get(`${path}/package-generation/${String(assessed.version)}`)
      .set(operator)
      .expect(200, { status: 'Preparing', version: assessed.version });
    databaseQuery
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ acquired: false }] });
    await http
      .post(`${path}/packages`)
      .set(operator)
      .send({
        ...prepare,
        decision: { kind: 'Partial', reason: 'One source unavailable' },
      })
      .expect(202, { status: 'Preparing', version: assessed.version });
    await http
      .post(`${path}/packages`)
      .set(operator)
      .send({ ...prepare, decision: { kind: 'Full' } })
      .expect(409);
    await http
      .post(`${path}/packages`)
      .set(operator)
      .send({
        ...prepare,
        decision: { kind: 'Partial', reason: 'One source unavailable' },
      })
      .expect(201);
    const prepared = storage.save.mock.lastCall?.[0];
    const draftEffect = prepared?.packageEffect;
    if (prepared === undefined || draftEffect?.kind !== 'Replace') {
      throw new Error('Expected to prepare the package');
    }

    const draft = prepared.request.record.draft;
    if (draft === undefined) {
      throw new Error('Expected review revision');
    }

    storage.findGenerationReceipt.mockResolvedValue(prepared.audit);
    await http
      .get(`${path}/package-generation/${String(assessed.version)}`)
      .set(operator)
      .expect(200, {
        status: 'Ready',
        version: assessed.version,
        revision: draft.revision,
      })
      .expect('Cache-Control', 'no-store');
    await http
      .post(`${path}/packages`)
      .set(operator)
      .send({
        ...prepare,
        idempotencyKey: randomUUID(),
        decision: { kind: 'Partial', reason: 'One source unavailable' },
      })
      .expect(201, { revision: draft.revision, digest: draft.digest });
    storage.find.mockResolvedValue(prepared.request);
    storage.findPackage.mockResolvedValue(draftEffect.package);
    const preview = await http
      .get(`${path}/packages/${String(draft.revision)}`)
      .set(operator)
      .expect(200);
    expect(preview.body).toMatchObject({
      sourceChecks: [{ source: 'Mail', outcome: 'Unresolved' }],
    });
    expect(preview.text).not.toContain('mail-check');
    const approved = await advance(prepared.request.record.version, {
      action: 'Approve',
      revision: draft.revision,
      digest: draft.digest,
    });

    const delivery = `${deliveryRoute}/${id}`;
    await http
      .post(delivery)
      .send({ pickupKey: 'a'.repeat(64), verificationCode: 'b'.repeat(64) })
      .expect(404);
    const grant = await http
      .post(`${path}/delivery-access`)
      .set(operator)
      .send({
        expectedVersion: approved.version,
        change: { kind: 'Grant', idempotencyKey: randomUUID() },
      })
      .expect(200);
    const grantWrite = storage.save.mock.lastCall?.[0];
    const grantEffect = grantWrite?.packageEffect;
    if (grantWrite === undefined || grantEffect?.kind !== 'Grant') {
      throw new Error('Expected an active grant');
    }

    storage.find.mockResolvedValue(grantWrite.request);
    storage.findPackage.mockResolvedValue({
      ...draftEffect.package,
      grantDigest: grantEffect.digest,
    });
    await http
      .post(delivery)
      .send(grant.body)
      .expect(200)
      .expect('Cache-Control', 'no-store')
      .expect(
        'Content-Disposition',
        'attachment; filename="noasterisk-data-access.json"',
      )
      .expect(({ text }) => {
        expect(text).toBe(preview.text);
      });
    const delivered = storage.save.mock.lastCall?.[0].request;
    if (delivered === undefined) {
      throw new Error('Expected to record delivery');
    }

    expect(delivered.record.state).toBe('Delivered');
    storage.find.mockResolvedValue(delivered);
    await http
      .post(`${path}/delivery-access`)
      .set(operator)
      .send({
        expectedVersion: delivered.record.version - 1,
        change: { kind: 'Revoke' },
      })
      .expect(409);
    expect(storage.save.mock.lastCall?.[0].request).toBe(delivered);
    await http
      .post(`${path}/delivery-access`)
      .set(operator)
      .send({
        expectedVersion: delivered.record.version,
        change: { kind: 'Revoke' },
      })
      .expect(200);
    const revoked = storage.save.mock.lastCall?.[0];
    if (revoked === undefined) {
      throw new Error('Expected to revoke access');
    }

    expect(revoked.packageEffect).toEqual({ kind: 'Revoke' });
    storage.find.mockResolvedValue(revoked.request);
    storage.findPackage.mockResolvedValue(draftEffect.package);
    await http.post(delivery).send(grant.body).expect(404);
    const closed = await advance(revoked.request.record.version, {
      action: 'Close',
    });
    expect(closed.state).toBe('Closed');
    expect(storage.save.mock.lastCall?.[0].packageEffect).toEqual({
      kind: 'Remove',
    });
  });
});
