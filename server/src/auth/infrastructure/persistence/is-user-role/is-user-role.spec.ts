import { isUserRole } from '@auth/infrastructure/persistence/is-user-role';
import { UserRole } from '@auth/domain/user-role.enum';

describe('isUserRole', () => {
  it('accepts each supported user role', () => {
    expect(isUserRole(UserRole.Member)).toBe(true);
    expect(isUserRole(UserRole.Superuser)).toBe(true);
    expect(isUserRole(UserRole.Blocked)).toBe(true);
  });

  it('rejects values that are not persisted user roles', () => {
    expect(isUserRole('Unknown')).toBe(false);
    expect(isUserRole('')).toBe(false);
  });
});
