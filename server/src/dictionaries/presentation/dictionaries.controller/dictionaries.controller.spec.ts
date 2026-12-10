import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { DictionariesModule } from '@dictionaries/dictionaries.module';
import { DomainExceptionFilter } from '@shared/presentation/domain-exception.filter';
import { DICTIONARY_REPOSITORY } from '@dictionaries/domain/ports/dictionary.repository';
import { InMemoryDictionaryRepository } from '@dictionaries/infrastructure/in-memory-dictionary.repository';
import { DictionaryEntry } from '@dictionaries/domain/dictionary-entry';
import { DictionaryType } from '@dictionaries/domain/dictionary-type.enum';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

describe('DictionariesController', () => {
  const contextPromise = (async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [DictionariesModule],
    })
      .overrideProvider(DICTIONARY_REPOSITORY)
      .useClass(InMemoryDictionaryRepository)
      .compile();

    const app: INestApplication<App> = module.createNestApplication();
    app.use((req: Request, _res: Response, next: NextFunction) => {
      Object.assign(req, {
        user: { userId: 'test-user', workspaceId: 'ws-test', role: 'Member' },
      });
      next();
    });
    app.useGlobalFilters(new DomainExceptionFilter());
    await app.init();

    return {
      app,
      repo: module.get<InMemoryDictionaryRepository>(DICTIONARY_REPOSITORY),
    };
  })();

  beforeEach(async () => {
    const { app, repo } = await contextPromise;
    await request(app.getHttpServer())
      .post('/dictionaries')
      .send({ type: 'City', value: 'cache-reset' });
    repo.clear();
  });

  afterAll(async () => {
    await (await contextPromise).app.close();
  });

  describe('GET /dictionaries', () => {
    it('returns 200 with grouped dictionaries', async () => {
      const { app, repo } = await contextPromise;
      await repo.save(
        new DictionaryEntry('e1', DictionaryType.FirstName, 'jan', new Date()),
      );
      await repo.save(
        new DictionaryEntry(
          'e2',
          DictionaryType.Merchant,
          'BIEDRONKA',
          new Date(),
        ),
      );

      const res = await request(app.getHttpServer()).get('/dictionaries');
      const body = z
        .object({
          firstNames: z.array(z.string()),
          surnames: z.array(z.string()),
          merchants: z.array(z.string()),
          cities: z.array(z.string()),
          phrases: z.array(z.string()),
        })
        .parse(res.body);

      expect(res.status).toBe(200);
      expect(body.firstNames).toContain('jan');
      expect(body.merchants).toContain('BIEDRONKA');
      expect(body.surnames).toEqual([]);
    });

    it('returns Cache-Control and ETag headers', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer()).get('/dictionaries');

      expect(res.status).toBe(200);
      expect(res.headers['cache-control']).toBe('public, max-age=86400');
      const etag = z.string().parse(res.headers['etag']);
      expect(etag).toHaveLength(34);
      expect(etag.startsWith('"')).toBe(true);
      expect(etag.endsWith('"')).toBe(true);
      expect(
        etag
          .slice(1, -1)
          .split('')
          .every((character) => '0123456789abcdef'.includes(character)),
      ).toBe(true);
    });

    it('returns 304 when If-None-Match matches ETag', async () => {
      const { app } = await contextPromise;
      const first = await request(app.getHttpServer()).get('/dictionaries');
      const etag = z.string().parse(first.headers['etag']);

      const second = await request(app.getHttpServer())
        .get('/dictionaries')
        .set('If-None-Match', etag);

      expect(second.status).toBe(304);
      expect(second.body).toEqual({});
    });

    it('returns 200 with new ETag after data changes', async () => {
      const { app } = await contextPromise;
      const first = await request(app.getHttpServer()).get('/dictionaries');
      const etagBefore = z.string().parse(first.headers['etag']);

      await request(app.getHttpServer())
        .post('/dictionaries')
        .send({ type: 'City', value: 'Poznań' });

      const second = await request(app.getHttpServer())
        .get('/dictionaries')
        .set('If-None-Match', etagBefore);

      expect(second.status).toBe(200);
      expect(second.headers['etag']).not.toBe(etagBefore);
    });
  });

  describe('GET /dictionaries/:type', () => {
    it('returns 200 with values for valid type', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer()).get(
        '/dictionaries/FirstName',
      );

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('returns 400 for invalid type', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer()).get(
        '/dictionaries/InvalidType',
      );

      expect(res.status).toBe(400);
    });

    it('returns ETag and Cache-Control headers', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer()).get(
        '/dictionaries/FirstName',
      );

      expect(res.status).toBe(200);
      expect(res.headers['cache-control']).toBe('public, max-age=86400');
      const etag = z.string().parse(res.headers['etag']);
      expect(etag).toHaveLength(34);
      expect(etag.startsWith('"')).toBe(true);
      expect(etag.endsWith('"')).toBe(true);
      expect(
        etag
          .slice(1, -1)
          .split('')
          .every((character) => '0123456789abcdef'.includes(character)),
      ).toBe(true);
    });

    it('returns 304 when If-None-Match matches ETag', async () => {
      const { app } = await contextPromise;
      const first = await request(app.getHttpServer()).get(
        '/dictionaries/FirstName',
      );
      const etag = z.string().parse(first.headers['etag']);

      const second = await request(app.getHttpServer())
        .get('/dictionaries/FirstName')
        .set('If-None-Match', etag);

      expect(second.status).toBe(304);
    });
  });

  describe('POST /dictionaries', () => {
    it('returns 201 with created entry for valid data', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/dictionaries')
        .send({ type: 'City', value: 'kraków' });
      const body = z
        .object({ id: z.uuid(), value: z.string() })
        .parse(res.body);

      expect(res.status).toBe(201);
      expect(body.id).toBeDefined();
      expect(body.value).toBe('KRAKÓW');
    });

    it('returns 400 when Zod validation fails (missing type)', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/dictionaries')
        .send({ value: 'test' });

      expect(res.status).toBe(400);
    });

    it('returns 400 when value is empty', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/dictionaries')
        .send({ type: 'FirstName', value: '' });

      expect(res.status).toBe(400);
    });

    it('returns 400 for invalid type value in Zod schema', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/dictionaries')
        .send({ type: 'Unknown', value: 'test' });

      expect(res.status).toBe(400);
    });

    it('returns 409 when duplicate entry exists', async () => {
      const { app } = await contextPromise;
      await request(app.getHttpServer())
        .post('/dictionaries')
        .send({ type: 'FirstName', value: 'duplicate' });

      const res = await request(app.getHttpServer())
        .post('/dictionaries')
        .send({ type: 'FirstName', value: 'duplicate' });

      expect(res.status).toBe(409);
    });
  });

  describe('POST /dictionaries/bulk', () => {
    it('returns 201 with import result for valid data', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/dictionaries/bulk')
        .send({ type: 'Surname', values: ['Kowalski', 'Nowak'] });
      const body = z
        .object({ imported: z.number(), skipped: z.number() })
        .parse(res.body);

      expect(res.status).toBe(201);
      expect(body.imported).toBe(2);
      expect(body.skipped).toBe(0);
    });

    it('returns 400 when values array is empty', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/dictionaries/bulk')
        .send({ type: 'Surname', values: [] });

      expect(res.status).toBe(400);
    });

    it('returns 400 for extra fields (strict)', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer())
        .post('/dictionaries/bulk')
        .send({ type: 'Surname', values: ['Test'], extra: 'field' });

      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /dictionaries/:id', () => {
    it('returns 204 when entry exists', async () => {
      const { app, repo } = await contextPromise;
      const entry = DictionaryEntry.create({
        type: DictionaryType.Phrase,
        value: 'to-delete',
      });
      await repo.save(entry);

      const res = await request(app.getHttpServer()).delete(
        `/dictionaries/${entry.id}`,
      );

      expect(res.status).toBe(204);
    });

    it('returns 404 when entry does not exist', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer()).delete(
        '/dictionaries/550e8400-e29b-41d4-a716-446655440099',
      );

      expect(res.status).toBe(404);
    });

    it('returns 400 for invalid UUID', async () => {
      const { app } = await contextPromise;
      const res = await request(app.getHttpServer()).delete(
        '/dictionaries/not-a-uuid',
      );

      expect(res.status).toBe(400);
    });
  });
});
