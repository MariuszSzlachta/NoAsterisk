import express from 'express';
import request from 'supertest';
import { JsonContentTypeMiddleware } from '@shared/presentation/json-content-type.middleware';

describe('JsonContentTypeMiddleware', () => {
  it('rejects a request body without a JSON content type', async () => {
    const app = express();
    const middleware = new JsonContentTypeMiddleware();

    app.use(middleware.use.bind(middleware));
    app.post('/resource', (_request, response) => {
      response.status(204).end();
    });

    const response = await request(app)
      .post('/resource')
      .set('Content-Type', 'text/plain')
      .send('payload');

    expect(response.status).toBe(415);
    expect(response.body).toEqual({
      statusCode: 415,
      message: 'Unsupported Media Type. Content-Type must be application/json',
    });
  });

  it('allows a request body declared as JSON', async () => {
    const app = express();
    const middleware = new JsonContentTypeMiddleware();

    app.use(middleware.use.bind(middleware));
    app.post('/resource', (_request, response) => {
      response.status(204).end();
    });

    const response = await request(app)
      .post('/resource')
      .send({ value: 'payload' });

    expect(response.status).toBe(204);
  });

  it('allows a bodyless write request without a content type', async () => {
    const app = express();
    const middleware = new JsonContentTypeMiddleware();

    app.use(middleware.use.bind(middleware));
    app.post('/resource', (_request, response) => {
      response.status(204).end();
    });

    const response = await request(app).post('/resource');

    expect(response.status).toBe(204);
  });

  it('does not apply the JSON requirement to GET requests', async () => {
    const app = express();
    const middleware = new JsonContentTypeMiddleware();

    app.use(middleware.use.bind(middleware));
    app.get('/resource', (_request, response) => {
      response.status(204).end();
    });

    const response = await request(app)
      .get('/resource')
      .set('Content-Length', '1');

    expect(response.status).toBe(204);
  });
});
