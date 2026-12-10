import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { z } from 'zod';

import { AppModule } from '@server/app.module';
import { createApp } from '@server/app-bootstrap';

export const runSecurityTest = async (
  execute: (context: {
    readonly app: NestExpressApplication;
    readonly accessToken: string;
    readonly refreshCookie: string;
  }) => Promise<void>,
): Promise<void> => {
  const app = await createApp(AppModule);

  try {
    const response = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'security@example.com',
        password: 'Secure1!pass',
        privacyPolicyVersion: 'privacy-alpha-1',
        termsVersion: 'terms-alpha-1',
      })
      .expect(201);

    const accessToken = z
      .object({ accessToken: z.string() })
      .parse(response.body).accessToken;
    const cookieHeader = z
      .union([z.string(), z.array(z.string())])
      .optional()
      .parse(response.headers['set-cookie']);
    const firstCookie =
      typeof cookieHeader === 'string' ? cookieHeader : cookieHeader?.[0];
    if (!firstCookie) {
      throw new Error('Expected refresh cookie');
    }

    const refreshCookie = firstCookie.split(';')[0];
    if (!refreshCookie) {
      throw new Error('Expected refresh cookie value');
    }

    await execute({ app, accessToken, refreshCookie });
  } finally {
    await app.close();
  }
};
