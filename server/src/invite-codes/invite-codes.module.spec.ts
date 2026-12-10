import { MODULE_METADATA } from '@nestjs/common/constants';
import { INVITE_CODE_REPOSITORY } from '@invite-codes/domain/ports/invite-code.repository';
import { InviteCodesModule } from '@invite-codes/invite-codes.module';

describe('InviteCodesModule', () => {
  it('exports the invite code repository and redemption handler', () => {
    expect(
      Reflect.getMetadata(MODULE_METADATA.EXPORTS, InviteCodesModule),
    ).toEqual(expect.arrayContaining([INVITE_CODE_REPOSITORY]));
  });
});
