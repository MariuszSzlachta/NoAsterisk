import {
  Catch,
  HttpException,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import { DomainError } from '@budget/domain';

@Catch()
export class PrivacyHttpErrorFilter implements ExceptionFilter {
  // Derive Nest's catch-all boundary contract instead of narrowing arbitrary thrown values locally.
  catch(
    error: Parameters<ExceptionFilter['catch']>[0],
    host: ArgumentsHost,
  ): void {
    const response = host.switchToHttp().getResponse<Response>();
    response.header('Cache-Control', 'no-store');
    if (error instanceof HttpException) {
      response.status(error.getStatus()).json({ code: 'InvalidRequest' });
      return;
    }

    if (error instanceof DomainError) {
      response.status(409).json({ code: 'Conflict' });
      return;
    }

    if (error instanceof PrivacyWorkflowError) {
      const status = {
        Conflict: 409,
        Denied: 404,
        NotFound: 404,
        Unavailable: 503,
      }[error.code];
      response.status(status).json({ code: error.code });
      return;
    }

    response.status(503).json({ code: 'Unavailable' });
  }
}
