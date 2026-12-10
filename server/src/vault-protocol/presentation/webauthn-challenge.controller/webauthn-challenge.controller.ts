import {
  BadRequestException,
  Body,
  Controller,
  Inject,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '@shared/auth/current-user.decorator';
import type { CurrentUserPayload } from '@shared/auth/current-user';
import { THROTTLE_SENSITIVE } from '@shared/presentation/throttle.constants';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import { WebauthnChallengeHandler } from '@vault-protocol/application/webauthn-challenge.handler';
import { challengeSchema } from '@vault-protocol/presentation/webauthn-challenge.controller/challenge-schema';
import { requiredUserVerification } from '@vault-protocol/presentation/webauthn-challenge.controller/user-verification-requirement';
import type { ChallengeDto } from '@vault-protocol/presentation/webauthn-challenge.controller/types';

@Controller('users/me/vault/webauthn')
export class WebauthnChallengeController {
  constructor(
    @Inject(WebauthnChallengeHandler)
    private readonly handler: Pick<WebauthnChallengeHandler, 'create'>,
  ) {}

  @Post('challenge')
  @Throttle(THROTTLE_SENSITIVE)
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(challengeSchema)) dto: ChallengeDto,
  ): Promise<{
    readonly challenge: string;
    readonly expiresAt: string;
    readonly type: Awaited<
      ReturnType<WebauthnChallengeHandler['create']>
    >['type'];
    readonly userVerification: typeof requiredUserVerification;
  }> {
    try {
      const record = await this.handler.create({
        userId: user.userId,
        vaultId: dto.vaultId,
        deviceId: dto.deviceId,
        type: dto.type,
      });
      return {
        challenge: record.challenge,
        expiresAt: new Date(record.expiresAt).toISOString(),
        type: record.type,
        userVerification: requiredUserVerification,
      };
    } catch {
      throw new BadRequestException('Unable to create WebAuthn challenge');
    }
  }
}
