import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { CurrentUser } from '@shared/auth/current-user.decorator';
import type { CurrentUserPayload } from '@shared/auth/current-user';

describe('CurrentUser', () => {
  it('registers the authenticated user parameter on a controller method', () => {
    class TestController {
      handler(_user: CurrentUserPayload): void {}
    }

    CurrentUser()(TestController.prototype, 'handler', 0);

    expect(
      Reflect.getMetadata(ROUTE_ARGS_METADATA, TestController, 'handler'),
    ).toBeDefined();
  });
});
