import { Body, Controller, Inject, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '@shared/auth/current-user.decorator';
import type { CurrentUserPayload } from '@shared/auth/current-user';
import { THROTTLE_SENSITIVE } from '@shared/presentation/throttle.constants';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import { IssueServerShareHandler } from '@vault-protocol/application/issue-server-share-handler';
import { RotateVaultHandler } from '@vault-protocol/application/rotate-vault';
import { issueServerShareSchema } from '@vault-protocol/presentation/vault-protocol.controller/issue-server-share-schema';
import { rotateVaultSchema } from '@vault-protocol/presentation/vault-protocol.controller/rotate-vault-schema';
import type {
  IssueServerShareDto,
  RotateVaultDto,
  VaultServerShareResponse,
} from '@vault-protocol/presentation/vault-protocol.controller/types';

@Controller('users/me/vault')
export class VaultProtocolController {
  constructor(
    @Inject(IssueServerShareHandler)
    private readonly issueServerShare: Pick<IssueServerShareHandler, 'execute'>,
    @Inject(RotateVaultHandler)
    private readonly rotateVault: Pick<RotateVaultHandler, 'execute'>,
  ) {}

  @Post('server-share')
  @Throttle(THROTTLE_SENSITIVE)
  async issue(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(issueServerShareSchema))
    dto: IssueServerShareDto,
  ): Promise<VaultServerShareResponse> {
    return this.issueServerShare.execute({ user, deviceId: dto.deviceId });
  }

  @Post('rotate')
  @Throttle(THROTTLE_SENSITIVE)
  async rotate(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(rotateVaultSchema)) dto: RotateVaultDto,
  ): ReturnType<RotateVaultHandler['execute']> {
    return this.rotateVault.execute({ user, ...dto });
  }
}
