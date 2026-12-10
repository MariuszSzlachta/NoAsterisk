import {
  RequirePermission,
  REQUIRED_PERMISSION_KEY,
} from '@auth/presentation/decorators/require-permission.decorator';
import type { RequiredPermission } from '@auth/presentation/decorators/require-permission.decorator';

describe('RequirePermission', () => {
  it('stores the required resource and action on a handler', () => {
    const permission: RequiredPermission = {
      resourceType: 'account',
      action: 'read',
    };

    class TransactionController {
      @RequirePermission(permission)
      list(): void {}
    }

    expect(
      Reflect.getMetadata(
        REQUIRED_PERMISSION_KEY,
        TransactionController.prototype.list,
      ),
    ).toEqual(permission);
  });
});
