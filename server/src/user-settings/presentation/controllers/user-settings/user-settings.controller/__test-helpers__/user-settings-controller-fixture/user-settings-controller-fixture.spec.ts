import { UserSettingsController } from '@user-settings/presentation/controllers/user-settings';
import { createUserSettingsControllerFixture } from '@user-settings/presentation/controllers/user-settings/user-settings.controller/__test-helpers__/user-settings-controller-fixture';

describe('createUserSettingsControllerFixture', () => {
  it('creates the controller with a deterministic authenticated user', () => {
    const fixture = createUserSettingsControllerFixture();

    expect(fixture.controller).toBeInstanceOf(UserSettingsController);
    expect(fixture.user).toEqual({
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    });
  });
});
