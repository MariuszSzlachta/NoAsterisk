import { describe, expect, it, jest } from '@jest/globals';
import type { Provider, Type } from '@nestjs/common';
import request from 'supertest';
import { z } from 'zod';
import { runSecurityTest } from '@server/test/security-test-context';
import { THROTTLE_AUTH } from '@shared/presentation/throttle.constants';
import { clearedRefreshTokenCookiePattern } from '@shared/presentation/refresh-token-cookie/cleared-refresh-token-cookie';
import { secureRefreshTokenCookiePattern } from '@shared/presentation/refresh-token-cookie/secure-refresh-token-cookie';

jest.mock('@shared/infrastructure/database/persistence.provider', () => ({
  createRepositoryProvider: (
    token: symbol,
    _postgresImplementation: Type,
    inMemoryImplementation: Type,
  ): Provider => ({ provide: token, useClass: inMemoryImplementation }),
}));

describe('Security controls', () => {
  it('emits baseline OWASP security headers', async () => {
    await runSecurityTest(async ({ app }) => {
      const response = await request(app.getHttpServer()).get(
        '/api/dictionaries',
      );

      expect(response.status).toBe(200);
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('SAMEORIGIN');
      expect(response.headers['referrer-policy']).toBe('no-referrer');
      expect(response.headers['content-security-policy']).toContain(
        "default-src 'self'",
      );
    });
  });

  it('allows only the configured CORS origin with credentials', async () => {
    await runSecurityTest(async ({ app }) => {
      const allowed = await request(app.getHttpServer())
        .options('/api/auth/login')
        .set('Origin', 'http://localhost:5173')
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'content-type');

      expect(allowed.status).toBe(204);
      expect(allowed.headers['access-control-allow-origin']).toBe(
        'http://localhost:5173',
      );
      expect(allowed.headers['access-control-allow-credentials']).toBe('true');

      const denied = await request(app.getHttpServer())
        .options('/api/auth/login')
        .set('Origin', 'https://attacker.example')
        .set('Access-Control-Request-Method', 'POST');

      expect(denied.headers['access-control-allow-origin']).not.toBe(
        'https://attacker.example',
      );
    });
  });

  it('rejects unauthenticated API access and enforces roles', async () => {
    await runSecurityTest(async ({ app, accessToken }) => {
      const unauthenticated = await request(app.getHttpServer())
        .get('/api/transactions')
        .expect(404);
      expect(unauthenticated.status).toBe(404);

      const hiddenRoutes = await Promise.all(
        ['/api/transactions', '/api/categories', '/api/import-profiles'].map(
          (path) =>
            request(app.getHttpServer())
              .get(path)
              .set('Authorization', `Bearer ${accessToken}`)
              .expect(404),
        ),
      );
      expect(hiddenRoutes.every((response) => response.status === 404)).toBe(
        true,
      );

      const forbidden = await request(app.getHttpServer())
        .get('/api/admin/invite-codes')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);
      expect(forbidden.status).toBe(403);
    });
  });

  it('rejects content-type confusion and mass-assignment payloads', async () => {
    await runSecurityTest(async ({ app }) => {
      const unsupportedContentType = await request(app.getHttpServer())
        .post('/api/auth/login')
        .set('Content-Type', 'application/x-www-form-urlencoded')
        .send('email=security%40example.com&password=Secure1%21pass')
        .expect(415);
      expect(unsupportedContentType.status).toBe(415);

      const massAssignment = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'security@example.com',
          password: 'Secure1!pass',
          role: 'Superuser',
        })
        .expect(400);
      expect(massAssignment.status).toBe(400);
    });
  });

  it('keeps refresh tokens out of JSON and protects them with cookie flags', async () => {
    await runSecurityTest(async ({ app, refreshCookie }) => {
      const login = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'security@example.com', password: 'Secure1!pass' });

      expect(login.body).not.toHaveProperty('refreshToken');
      expect(login.headers['set-cookie']).toEqual(
        expect.arrayContaining([
          expect.stringMatching(secureRefreshTokenCookiePattern),
        ]),
      );

      const refresh = await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', refreshCookie)
        .send({});

      expect(refresh.status).toBe(200);
      expect(refresh.body).not.toHaveProperty('refreshToken');
      const refreshAccessToken = z
        .object({ accessToken: z.string() })
        .parse(refresh.body).accessToken;
      expect(refreshAccessToken).toEqual(expect.any(String));

      const rotatedCookieHeader = z
        .union([z.string(), z.array(z.string())])
        .optional()
        .parse(refresh.headers['set-cookie']);
      const rotatedCookie =
        typeof rotatedCookieHeader === 'string'
          ? rotatedCookieHeader
          : rotatedCookieHeader?.[0];
      if (!rotatedCookie) {
        throw new Error('Expected rotated refresh cookie');
      }

      const rotatedRefreshCookie = rotatedCookie.split(';')[0];
      if (!rotatedRefreshCookie) {
        throw new Error('Expected rotated refresh cookie value');
      }

      await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', refreshCookie)
        .send({})
        .expect(401);

      const secondRefresh = await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', rotatedRefreshCookie)
        .send({})
        .expect(200);

      await request(app.getHttpServer())
        .post('/api/users/me/logout')
        .set(
          'Authorization',
          `Bearer ${z.object({ accessToken: z.string() }).parse(secondRefresh.body).accessToken}`,
        )
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/transactions')
        .set(
          'Authorization',
          `Bearer ${z.object({ accessToken: z.string() }).parse(secondRefresh.body).accessToken}`,
        )
        .expect(404);

      await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .send({ refreshToken: refreshCookie })
        .expect(400);
    });
  });

  it('deletes the account, clears the refresh cookie and rejects old sessions', async () => {
    await runSecurityTest(async ({ app }) => {
      const registration = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'account-deletion@example.com',
          password: 'Secure1!delete',
          privacyPolicyVersion: 'privacy-alpha-1',
          termsVersion: 'terms-alpha-1',
        })
        .expect(201);
      const cookieHeader = z
        .union([z.string(), z.array(z.string())])
        .optional()
        .parse(registration.headers['set-cookie']);
      const firstCookie =
        typeof cookieHeader === 'string' ? cookieHeader : cookieHeader?.[0];
      if (!firstCookie) {
        throw new Error('Expected deletion test refresh cookie');
      }

      const refreshCookie = firstCookie.split(';')[0];
      if (typeof refreshCookie !== 'string') {
        throw new Error('Expected deletion test refresh cookie value');
      }

      const accessToken = z
        .object({ accessToken: z.string() })
        .parse(registration.body).accessToken;

      const deletion = await request(app.getHttpServer())
        .delete('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ password: 'Secure1!delete' })
        .expect(204);

      expect(deletion.headers['set-cookie']).toEqual(
        expect.arrayContaining([
          expect.stringMatching(clearedRefreshTokenCookiePattern),
        ]),
      );

      await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(401);
      await request(app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', refreshCookie)
        .send({})
        .expect(401);
    });
  });

  it('enforces the authentication rate limit', async () => {
    await runSecurityTest(async ({ app }) => {
      const responses = await Promise.all(
        Array.from({ length: THROTTLE_AUTH.default.limit + 1 }, (_, index) =>
          request(app.getHttpServer())
            .post('/api/auth/login')
            .send({
              email: `rate-limit-${index.toString()}@example.com`,
              password: 'wrong-password',
            }),
        ),
      );

      expect(responses.some((response) => response.status === 429)).toBe(true);
    });
  });

  it('enforces the JSON body size limit', async () => {
    await runSecurityTest(async ({ app }) => {
      const oversizedBody = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'security@example.com',
          password: 'x'.repeat(10_500_000),
        })
        .expect(413);
      expect(oversizedBody.status).toBe(413);
    });
  });
});
