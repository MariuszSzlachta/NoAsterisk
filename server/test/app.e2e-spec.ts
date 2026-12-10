import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '@server/app.module';

describe('AppController (e2e)', () => {
  const appPromise = (async (): Promise<INestApplication<App>> => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    return app;
  })();

  it('/ (GET)', async () => {
    const app = await appPromise;
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it('does not register the retired imports API', async () => {
    const app = await appPromise;
    return request(app.getHttpServer()).get('/api/imports').expect(404);
  });

  afterAll(async () => {
    const app = await appPromise;
    await app.close();
  });
});
