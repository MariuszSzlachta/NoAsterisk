import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { InviteCodesModule } from '@invite-codes/invite-codes.module';
import { DomainExceptionFilter } from '@shared/presentation/domain-exception.filter';
import { INVITE_CODE_REPOSITORY } from '@invite-codes/domain/ports/invite-code.repository';
import { InMemoryInviteCodeRepository } from '@invite-codes/infrastructure/in-memory-invite-code';
import { InviteCode } from '@invite-codes/domain/invite-code';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

describe('InviteCodesController', () => {
  const contextPromise = (async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [InviteCodesModule],
    })
      .overrideProvider(INVITE_CODE_REPOSITORY)
      .useClass(InMemoryInviteCodeRepository)
      .compile();

    const app: INestApplication<App> = module.createNestApplication();
    app.use((req: Request, _res: Response, next: NextFunction) => {
      Object.assign(req, {
        user: {
          userId: 'admin-user-1',
          workspaceId: 'ws-admin',
          role: 'Superuser',
        },
      });
      next();
    });
    app.useGlobalFilters(new DomainExceptionFilter());
    await app.init();

    return {
      app,
      repo: module.get<InMemoryInviteCodeRepository>(INVITE_CODE_REPOSITORY),
    };
  })();

  beforeEach(async () => {
    const { repo } = await contextPromise;
    repo.clear();
  });

  afterAll(async () => {
    const { app } = await contextPromise;
    await app.close();
  });

  describe('GET /admin/invite-codes', () => {
    it('returns 200 with empty array', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .get('/admin/invite-codes')
        .expect(200);

      expect(z.array(z.unknown()).parse(res.body)).toEqual([]);
    });

    it('returns all codes as DTOs', async () => {
      const { app, repo } = await contextPromise;
      const code = InviteCode.create({ createdBy: 'admin-user-1' });
      await repo.save(code);

      const res = await request(app.getHttpServer())
        .get('/admin/invite-codes')
        .expect(200);

      const body = z
        .array(
          z.object({
            id: z.uuid(),
            code: z.string(),
            status: z.enum(['Available', 'Used', 'Expired']),
          }),
        )
        .parse(res.body);
      expect(body).toHaveLength(1);
      expect(body[0]).toMatchObject({
        id: code.id,
        code: code.code,
        status: 'Available',
      });
    });
  });

  describe('POST /admin/invite-codes', () => {
    it('returns 201 with generated code', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/admin/invite-codes')
        .send({})
        .expect(201);

      const body = z
        .object({ id: z.uuid(), code: z.string(), status: z.string() })
        .parse(res.body);
      expect(body.code).toHaveLength(8);
      expect(body.status).toBe('Available');
      expect(body.id).toBeDefined();
    });

    it('accepts optional expiresAt', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/admin/invite-codes')
        .send({ expiresAt: '2030-01-01T00:00:00.000Z' })
        .expect(201);

      const body = z.object({ expiresAt: z.iso.datetime() }).parse(res.body);
      expect(body.expiresAt).toBe('2030-01-01T00:00:00.000Z');
    });

    it('returns 400 for invalid expiresAt format', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/admin/invite-codes')
        .send({ expiresAt: 'not-a-date' });
      expect(res.status).toBe(400);
    });

    it('returns 400 for unexpected fields', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/admin/invite-codes')
        .send({ expiresAt: '2030-01-01T00:00:00.000Z', extra: 'field' });
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /admin/invite-codes/:id', () => {
    it('returns 204 for Available code', async () => {
      const { app, repo } = await contextPromise;
      const code = InviteCode.create({ createdBy: 'admin-user-1' });
      await repo.save(code);

      const res = await request(app.getHttpServer()).delete(
        `/admin/invite-codes/${code.id}`,
      );
      expect(res.status).toBe(204);

      const found = await repo.findById(code.id);
      expect(found).toBeUndefined();
    });

    it('returns 400 when code is already used', async () => {
      const { app, repo } = await contextPromise;
      const code = InviteCode.create({ createdBy: 'admin-user-1' });
      const used = code.redeem('user-1');
      await repo.save(used);

      const res = await request(app.getHttpServer()).delete(
        `/admin/invite-codes/${used.id}`,
      );
      expect(res.status).toBe(400);
    });

    it('returns 400 when code not found', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer()).delete(
        '/admin/invite-codes/00000000-0000-0000-0000-000000000099',
      );
      expect(res.status).toBe(400);
    });

    it('returns 400 for invalid UUID param', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer()).delete(
        '/admin/invite-codes/not-a-uuid',
      );
      expect(res.status).toBe(400);
    });
  });
});
