import { Controller, Get, Module } from '@nestjs/common';
import request from 'supertest';
import { createApp } from '@server/app-bootstrap';

@Controller('health')
class BootstrapHealthController {
  @Get()
  getHealth(): { readonly status: 'ok' } {
    return { status: 'ok' };
  }
}

@Module({ controllers: [BootstrapHealthController] })
class BootstrapTestModule {}

describe('createApp', () => {
  it('exposes the root module behind the configured API prefix', async () => {
    const app = await createApp(BootstrapTestModule);

    try {
      const prefixedResponse = await request(app.getHttpServer()).get(
        '/api/health',
      );
      expect(prefixedResponse.status).toBe(200);
      expect(prefixedResponse.body).toEqual({ status: 'ok' });

      const unprefixedResponse = await request(app.getHttpServer()).get(
        '/health',
      );
      expect(unprefixedResponse.status).toBe(404);
    } finally {
      await app.close();
    }
  });
});
