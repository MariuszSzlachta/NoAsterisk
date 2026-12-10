import { GoneException } from '@nestjs/common';
import { createUserSettingsControllerFixture } from '@user-settings/presentation/controllers/user-settings/user-settings.controller/__test-helpers__/user-settings-controller-fixture';

describe('UserSettingsController legacy vault boundary', () => {
  it('rejects v1 vault writes without invoking the legacy handler', async () => {
    const { controller, user } = createUserSettingsControllerFixture();

    await expect(
      controller.uploadVault(user, { encryptedBlob: 'YQ==', baseRevision: 0 }),
    ).rejects.toBeInstanceOf(GoneException);
  });

  it('rejects v1 vault reads before exposing legacy ciphertext', async () => {
    const { controller, user } = createUserSettingsControllerFixture();

    await expect(controller.getVault(user)).rejects.toBeInstanceOf(
      GoneException,
    );
  });
});
