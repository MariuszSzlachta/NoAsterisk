import type { CurrentUserPayload } from '@auth/presentation/decorators/current-user.decorator';
import { UserSettingsController } from '@user-settings/presentation/controllers/user-settings';

export const createUserSettingsControllerFixture = (): {
  readonly controller: UserSettingsController;
  readonly user: CurrentUserPayload;
} => {
  const dependency = { execute: jest.fn() };

  return {
    controller: new UserSettingsController(
      dependency,
      dependency,
      dependency,
      dependency,
      dependency,
      dependency,
      dependency,
      dependency,
    ),
    user: {
      userId: 'user-1',
      workspaceId: 'workspace-1',
      role: 'Member',
    },
  };
};
