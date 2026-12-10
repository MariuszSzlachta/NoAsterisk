import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthModule } from '@auth/auth.module';
import { REGISTRATION_MODE } from '@auth/application/registration-mode';
import { DomainExceptionFilter } from '@shared/presentation/domain-exception.filter';
import { REGISTRATION_CONSENT } from '@auth/application/consent/registration-consent';
import { z } from 'zod';

describe('AuthController', () => {
  const appPromise: Promise<INestApplication<App>> = Test.createTestingModule({
    imports: [AuthModule],
  })
    .overrideProvider(REGISTRATION_MODE)
    .useValue('open')
    .compile()
    .then(async (module: TestingModule) => {
      const app = module.createNestApplication();
      app.useGlobalFilters(new DomainExceptionFilter());
      await app.init();
      return app;
    });

  beforeAll(async () => {
    await appPromise;
  });

  afterAll(async () => {
    await (await appPromise).close();
  });

  describe('POST /auth/register', () => {
    it('returns access token and sets refresh token as an httpOnly cookie', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/register')
        .send({
          email: 'new@example.com',
          password: 'Secure1!pass',
          ...REGISTRATION_CONSENT,
        });
      const body = z
        .object({
          accessToken: z.string().min(1),
          user: z.object({
            email: z.string(),
            role: z.string(),
            workspaceId: z.string().min(1),
          }),
        })
        .parse(res.body);

      expect(res.status).toBe(201);
      expect(body.accessToken).toEqual(expect.any(String));
      expect(res.body).not.toHaveProperty('refreshToken');
      const registrationCookieHeader = z
        .union([z.string(), z.array(z.string())])
        .optional()
        .parse(res.headers['set-cookie']);
      const registrationCookies =
        typeof registrationCookieHeader === 'string'
          ? [registrationCookieHeader]
          : (registrationCookieHeader ?? []);
      const refreshCookie = registrationCookies.find((cookie) =>
        cookie.startsWith('budget_refresh_token='),
      );
      if (!refreshCookie) {
        throw new Error('Expected refresh token cookie');
      }

      expect(refreshCookie).toContain('; Path=/api/auth/refresh');
      expect(refreshCookie).toContain('; HttpOnly');
      expect(refreshCookie).toContain('; SameSite=Strict');
      expect(body.user.email).toBe('new@example.com');
      expect(body.user.role).toBe('Member');
      expect(body.user.workspaceId).toBeDefined();
    });

    it('returns 400 for duplicate email', async () => {
      await request((await appPromise).getHttpServer())
        .post('/auth/register')
        .send({
          email: 'dup@example.com',
          password: 'Secure1!pass',
          ...REGISTRATION_CONSENT,
        });

      const res = await request((await appPromise).getHttpServer())
        .post('/auth/register')
        .send({
          email: 'dup@example.com',
          password: 'Secure1!pass',
          ...REGISTRATION_CONSENT,
        });

      expect(res.status).toBe(400);
    });

    it('returns 400 for invalid email', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/register')
        .send({
          email: 'not-email',
          password: 'securepass',
          ...REGISTRATION_CONSENT,
        });

      expect(res.status).toBe(400);
    });

    it('returns 400 for short password', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/register')
        .send({
          email: 'valid@example.com',
          password: 'short',
          ...REGISTRATION_CONSENT,
        });

      expect(res.status).toBe(400);
    });

    it('returns 400 for extra fields (strict)', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/register')
        .send({
          email: 'x@example.com',
          password: 'Secure1!pass',
          ...REGISTRATION_CONSENT,
          admin: true,
        });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /auth/login', () => {
    beforeAll(async () => {
      await request((await appPromise).getHttpServer())
        .post('/auth/register')
        .send({
          email: 'login@example.com',
          password: 'MyPass1!word',
          ...REGISTRATION_CONSENT,
        });
    });

    it('returns 200 with access token for valid credentials', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/login')
        .send({ email: 'login@example.com', password: 'MyPass1!word' });
      const body = z
        .object({
          accessToken: z.string().min(1),
          user: z.object({ email: z.string() }),
        })
        .parse(res.body);

      expect(res.status).toBe(200);
      expect(body.accessToken).toEqual(expect.any(String));
      expect(body.user.email).toBe('login@example.com');
    });

    it('returns 400 for wrong password', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/login')
        .send({ email: 'login@example.com', password: 'wrongpass' });

      expect(res.status).toBe(400);
    });

    it('returns 400 for unknown email', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/login')
        .send({ email: 'unknown@example.com', password: 'whatever1' });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /auth/refresh', () => {
    it('returns access token and rotates the httpOnly refresh cookie', async () => {
      const registration = await request((await appPromise).getHttpServer())
        .post('/auth/register')
        .send({
          email: 'refresh@example.com',
          password: 'Secure1!pass',
          ...REGISTRATION_CONSENT,
        });
      const registrationCookieHeader = z
        .union([z.string(), z.array(z.string())])
        .optional()
        .parse(registration.headers['set-cookie']);
      const registrationCookies =
        typeof registrationCookieHeader === 'string'
          ? [registrationCookieHeader]
          : (registrationCookieHeader ?? []);
      const refreshCookie = registrationCookies.find((cookie) =>
        cookie.startsWith('budget_refresh_token='),
      );
      if (!refreshCookie) {
        throw new Error('Expected refresh cookie');
      }

      const res = await request((await appPromise).getHttpServer())
        .post('/auth/refresh')
        .set('Cookie', refreshCookie)
        .send({});
      const body = z.object({ accessToken: z.string().min(1) }).parse(res.body);

      expect(res.status).toBe(200);
      expect(body.accessToken).toEqual(expect.any(String));
      expect(res.body).not.toHaveProperty('refreshToken');
      const cookieHeader = z
        .union([z.string(), z.array(z.string())])
        .optional()
        .parse(res.headers['set-cookie']);
      const cookies =
        typeof cookieHeader === 'string'
          ? [cookieHeader]
          : (cookieHeader ?? []);
      const rotatedRefreshCookie = cookies.find((cookie) =>
        cookie.startsWith('budget_refresh_token='),
      );
      if (!rotatedRefreshCookie) {
        throw new Error('Expected rotated refresh token cookie');
      }

      expect(rotatedRefreshCookie).toContain('; Path=/api/auth/refresh');
      expect(rotatedRefreshCookie).toContain('; HttpOnly');
      expect(rotatedRefreshCookie).toContain('; SameSite=Strict');
    });

    it('returns 401 without the refresh cookie', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/refresh')
        .send({});

      expect(res.status).toBe(401);
    });

    it('rejects refresh tokens supplied in the request body', async () => {
      const res = await request((await appPromise).getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: 'invalid-token' });

      expect(res.status).toBe(400);
    });
  });
});
