import { createGuardFixtures } from '@auth/presentation/guards/guards-test-context/guard-fixtures';

describe('createGuardFixtures', () => {
  it('creates fresh guards and repositories for the auth guard specs', () => {
    const fixtures = createGuardFixtures();

    expect(fixtures.jwtAuthGuard).toBeDefined();
    expect(fixtures.rolesGuard).toBeDefined();
    expect(fixtures.permissionGuard).toBeDefined();
    expect(fixtures.token.verify).toBeDefined();
    expect(fixtures.userRepository.findById).toBeDefined();
    expect(fixtures.permissionRepository.hasPermission).toBeDefined();
  });
});
