import { MODULE_METADATA } from '@nestjs/common/constants';
import { IMPORT_PROFILE_REPOSITORY } from '@import-profiles/application/ports/import-profile.repository';
import { ImportProfilesModule } from '@import-profiles/import-profiles.module';

describe('ImportProfilesModule', () => {
  it('exports the import profile repository token', () => {
    expect(
      Reflect.getMetadata(MODULE_METADATA.EXPORTS, ImportProfilesModule),
    ).toContain(IMPORT_PROFILE_REPOSITORY);
  });
});
