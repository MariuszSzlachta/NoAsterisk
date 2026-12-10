import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { UserSettingsModule } from '@user-settings/user-settings.module';
import { DomainExceptionFilter } from '@shared/presentation/domain-exception.filter';
import { USER_REPOSITORY } from '@auth/domain/ports/user.repository';
import { InMemoryUserRepository } from '@auth/infrastructure/in-memory-user.repository';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

describe('AdminUsersController', () => {
  const adminUser = new User(
    '78a82ab1-f8d6-4e06-87a6-b1ee1e5e2f06',
    'admin@test.com',
    '$hash$',
    UserRole.Superuser,
    'ws-admin',
    new Date('2025-01-01'),
  );

  const memberUser = new User(
    '28b99fd4-bb76-446d-96ba-85a89f11df83',
    'member@test.com',
    '$hash$',
    UserRole.Member,
    'ws-member',
    new Date('2025-02-01'),
  );

  const contextPromise = (async () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      JWT_SECRET: 'test-secret',
      REGISTRATION_MODE: 'open',
    });

    const module: TestingModule = await Test.createTestingModule({
      imports: [UserSettingsModule],
    })
      .overrideProvider(USER_REPOSITORY)
      .useClass(InMemoryUserRepository)
      .compile();

    const app: INestApplication<App> = module.createNestApplication();
    app.use((req: Request, _res: Response, next: NextFunction) => {
      Object.assign(req, {
        user: {
          userId: '78a82ab1-f8d6-4e06-87a6-b1ee1e5e2f06',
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
      userRepo: module.get<InMemoryUserRepository>(USER_REPOSITORY),
    };
  })();

  beforeEach(async () => {
    const { userRepo } = await contextPromise;
    userRepo.clear();
    await userRepo.save(adminUser);
    await userRepo.save(memberUser);
  });

  afterAll(async () => {
    const { app } = await contextPromise;
    await app.close();
    jest.restoreAllMocks();
  });

  describe('GET /admin/users', () => {
    it('returns 200 with list of users', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .get('/admin/users')
        .expect(200);

      const users = z
        .array(
          z.object({ id: z.string(), email: z.string(), role: z.string() }),
        )
        .parse(res.body);
      expect(users).toHaveLength(2);
      expect(users[0]?.id).toBeDefined();
      expect(users[0]?.email).toBeDefined();
      expect(users[0]?.role).toBeDefined();
    });
  });

  describe('PATCH /admin/users/:id/block', () => {
    it('returns 204 and blocks a Member', async () => {
      const { app, userRepo } = await contextPromise;
      const response = await request(app.getHttpServer()).patch(
        '/admin/users/28b99fd4-bb76-446d-96ba-85a89f11df83/block',
      );
      expect(response.status).toBe(204);

      const user = await userRepo.findById(
        '28b99fd4-bb76-446d-96ba-85a89f11df83',
      );
      expect(user?.role).toBe(UserRole.Blocked);
    });

    it('returns 204 and unblocks a Blocked user', async () => {
      const { app, userRepo } = await contextPromise;
      const blocked = memberUser.block();
      await userRepo.save(blocked);

      const response = await request(app.getHttpServer()).patch(
        '/admin/users/28b99fd4-bb76-446d-96ba-85a89f11df83/block',
      );
      expect(response.status).toBe(204);

      const user = await userRepo.findById(
        '28b99fd4-bb76-446d-96ba-85a89f11df83',
      );
      expect(user?.role).toBe(UserRole.Member);
    });

    it('returns 400 when trying to block a Superuser', async () => {
      const { app } = await contextPromise;
      const response = await request(app.getHttpServer()).patch(
        '/admin/users/78a82ab1-f8d6-4e06-87a6-b1ee1e5e2f06/block',
      );
      expect(response.status).toBe(400);
    });

    it('returns 400 for invalid UUID', async () => {
      const { app } = await contextPromise;
      const response = await request(app.getHttpServer()).patch(
        '/admin/users/not-a-uuid/block',
      );
      expect(response.status).toBe(400);
    });
  });

  describe('DELETE /admin/users/:id', () => {
    it('returns 204 and deletes the user', async () => {
      const { app, userRepo } = await contextPromise;
      const response = await request(app.getHttpServer()).delete(
        '/admin/users/28b99fd4-bb76-446d-96ba-85a89f11df83',
      );
      expect(response.status).toBe(204);

      const user = await userRepo.findById(
        '28b99fd4-bb76-446d-96ba-85a89f11df83',
      );
      expect(user).toBeUndefined();
    });

    it('returns 400 when trying to delete self', async () => {
      const { app } = await contextPromise;
      const response = await request(app.getHttpServer()).delete(
        '/admin/users/78a82ab1-f8d6-4e06-87a6-b1ee1e5e2f06',
      );
      expect(response.status).toBe(400);
    });

    it('returns 400 for invalid UUID', async () => {
      const { app } = await contextPromise;
      const response = await request(app.getHttpServer()).delete(
        '/admin/users/not-a-uuid',
      );
      expect(response.status).toBe(400);
    });
  });
});
