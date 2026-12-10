import { UserRole } from '@auth/domain/user-role.enum';
import { userRoleValues } from '@auth/infrastructure/persistence/user-role-values';

describe('userRoleValues', () => {
  it('contains every persisted user role and cannot be mutated', () => {
    expect(userRoleValues).toEqual(Object.values(UserRole));
    expect(Object.isFrozen(userRoleValues)).toBe(true);
  });
});
