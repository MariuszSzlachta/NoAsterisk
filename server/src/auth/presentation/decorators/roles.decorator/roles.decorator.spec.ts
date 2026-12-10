import { UserRole } from '@auth/domain/user-role.enum';
import {
  ROLES_KEY,
  Roles,
} from '@auth/presentation/decorators/roles.decorator';

describe('Roles', () => {
  it('stores the allowed roles on a controller', () => {
    @Roles(UserRole.Superuser)
    class SuperuserController {}

    expect(Reflect.getMetadata(ROLES_KEY, SuperuserController)).toEqual([
      UserRole.Superuser,
    ]);
  });
});
