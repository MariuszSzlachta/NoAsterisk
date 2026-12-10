import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { CurrentUserPayload } from '@shared/auth/current-user';

export const CurrentUser = createParamDecorator<undefined, CurrentUserPayload>(
  (_data: undefined, context: ExecutionContext): CurrentUserPayload =>
    context.switchToHttp().getRequest<{ readonly user: CurrentUserPayload }>()
      .user,
);
