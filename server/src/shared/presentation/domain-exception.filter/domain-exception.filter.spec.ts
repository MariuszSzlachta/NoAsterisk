import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import express from 'express';
import request from 'supertest';
import { DomainError } from '@budget/domain';
import { DomainExceptionFilter } from '@shared/presentation/domain-exception.filter';

describe('DomainExceptionFilter', () => {
  it('maps a domain error to a safe HTTP 400 response', async () => {
    const app = express();
    const filter = new DomainExceptionFilter();

    app.get('/domain-error', (incoming, outgoing) => {
      const host = new ExecutionContextHost([incoming, outgoing]);
      filter.catch(new DomainError('Registration failed'), host);
    });

    const response = await request(app).get('/domain-error');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      statusCode: 400,
      message: 'Registration failed',
    });
  });
});
