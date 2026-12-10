import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { CurrentUserPayload } from '@auth/presentation/decorators/current-user.decorator/types';

export const CurrentUser = createParamDecorator<undefined, CurrentUserPayload>(
  (_data: undefined, ctx: ExecutionContext): CurrentUserPayload => {
    const request = ctx
      .switchToHttp()
      .getRequest<{ readonly user: CurrentUserPayload }>();
    return request.user;
  },
);
