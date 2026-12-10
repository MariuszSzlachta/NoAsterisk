import { NestFactory } from '@nestjs/core';
import type { Type } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { json } from 'express';
import helmet from 'helmet';
import { DomainExceptionFilter } from '@shared/presentation/domain-exception.filter';
import { JsonContentTypeMiddleware } from '@shared/presentation/json-content-type.middleware';

export const createApp = async (
  rootModule: Type<object>,
): Promise<NestExpressApplication> => {
  const app = await NestFactory.create<NestExpressApplication>(rootModule);

  app.setGlobalPrefix('api');
  app.use(helmet());
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    allowedHeaders: ['Content-Type', 'Authorization', 'If-Match'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  const contentTypeGuard = new JsonContentTypeMiddleware();
  app.use(contentTypeGuard.use.bind(contentTypeGuard));
  app.use(json({ limit: '10mb' }));
  app.useGlobalFilters(new DomainExceptionFilter());

  await app.init();
  return app;
};
