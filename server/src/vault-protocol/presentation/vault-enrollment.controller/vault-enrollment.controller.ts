import { Body, Controller, Inject, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '@shared/auth/current-user.decorator';
import type { CurrentUserPayload } from '@shared/auth/current-user';
import { THROTTLE_SENSITIVE } from '@shared/presentation/throttle.constants';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import { VaultEnrollmentHandler } from '@vault-protocol/application/vault-enrollment-handler';
import { confirmationSchema } from '@vault-protocol/presentation/vault-enrollment.controller/confirmation-schema';
import { finalizeSchema } from '@vault-protocol/presentation/vault-enrollment.controller/finalize-schema';
import { prepareSchema } from '@vault-protocol/presentation/vault-enrollment.controller/prepare-schema';
import type {
  ConfirmationDto,
  FinalizeDto,
  PrepareDto,
} from '@vault-protocol/presentation/vault-enrollment.controller/types';

@Controller('users/me/vault/enrollment')
export class VaultEnrollmentController {
  constructor(
    @Inject(VaultEnrollmentHandler)
    private readonly handler: Pick<
      VaultEnrollmentHandler,
      'prepare' | 'finalize' | 'confirm'
    >,
  ) {}

  @Post('prepare')
  @Throttle(THROTTLE_SENSITIVE)
  prepare(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(prepareSchema)) dto: PrepareDto,
  ): ReturnType<VaultEnrollmentHandler['prepare']> {
    return this.handler.prepare({ ...dto, user });
  }

  @Post('finalize')
  @Throttle(THROTTLE_SENSITIVE)
  async finalize(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(finalizeSchema)) dto: FinalizeDto,
  ): Promise<void> {
    await this.handler.finalize(user, {
      ...dto,
      userId: user.userId,
      workspaceId: user.workspaceId,
    });
  }

  @Post('confirm')
  @Throttle(THROTTLE_SENSITIVE)
  async confirm(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(confirmationSchema)) dto: ConfirmationDto,
  ): Promise<void> {
    await this.handler.confirm(user, {
      ...dto,
      userId: user.userId,
      workspaceId: user.workspaceId,
    });
  }
}
