import type { ExecutionContext } from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import type { CurrentUserPayload } from '@shared/auth/current-user';

export const createMockContext = (
  headers: Record<string, string>,
  user?: CurrentUserPayload,
): ExecutionContext => {
  const request = { headers, user };
  const context = new ExecutionContextHost([request]);
  context.setType('http');
  return context;
};
