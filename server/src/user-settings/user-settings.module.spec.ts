import { MODULE_METADATA } from '@nestjs/common/constants';
import { AdminDeleteUserHandler } from '@user-settings/application/commands/admin-delete-user';
import { UserSettingsModule } from '@user-settings/user-settings.module';

describe('UserSettingsModule', () => {
  it('exports administrative user handlers to the application composition root', () => {
    expect(
      Reflect.getMetadata(MODULE_METADATA.EXPORTS, UserSettingsModule),
    ).toEqual(expect.arrayContaining([AdminDeleteUserHandler]));
  });
});
