import { guardFixtures } from '@auth/presentation/guards/guards-test-context/guard-fixtures/shared-fixtures';

describe('guardFixtures', () => {
  it('provides the guards and mocks used by guard specs', () => {
    expect(guardFixtures.jwtAuthGuard).toBeDefined();
    expect(guardFixtures.rolesGuard).toBeDefined();
    expect(guardFixtures.permissionGuard).toBeDefined();
  });
});
