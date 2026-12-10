import { MODULE_METADATA } from '@nestjs/common/constants';
import { USER_REPOSITORY } from '@auth/domain/ports/user.repository';
import { AuthModule } from '@auth/auth.module';

describe('AuthModule', () => {
  it('registers the user repository binding used by authentication handlers', () => {
    expect(Reflect.getMetadata(MODULE_METADATA.PROVIDERS, AuthModule)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ provide: USER_REPOSITORY }),
      ]),
    );
  });
});
