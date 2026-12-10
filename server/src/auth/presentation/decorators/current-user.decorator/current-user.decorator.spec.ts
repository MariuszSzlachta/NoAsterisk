import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { CurrentUser } from '@auth/presentation/decorators/current-user.decorator';
import type { CurrentUserPayload } from '@auth/presentation/decorators/current-user.decorator';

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
