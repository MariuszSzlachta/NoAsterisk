import {
  Body,
  Inject,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { Public } from '@shared/presentation/public.decorator';
import { refreshTokenCookie } from '@shared/presentation/refresh-token-cookie';
import { THROTTLE_AUTH } from '@shared/presentation/throttle.constants';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import { passkeyOptionsSchema } from '@vault-protocol/presentation/passkey-auth.controller/options-schema';
import { passkeyVerifySchema } from '@vault-protocol/presentation/passkey-auth.controller/verify-schema';
import type {
  OptionsDto,
  PasskeyAuthVerifyResponseDto,
  VerifyDto,
} from '@vault-protocol/presentation/passkey-auth.controller/types';
import { PasskeyLoginHandler } from '@vault-protocol/application/passkey-login.handler';

@Public()
@Controller('auth/passkey')
export class PasskeyAuthController {
  constructor(
    @Inject(PasskeyLoginHandler)
    private readonly handler: Pick<
      PasskeyLoginHandler,
      'createOptions' | 'verify'
    >,
  ) {}

  @Post('options')
  @Throttle(THROTTLE_AUTH)
  @HttpCode(HttpStatus.OK)
  options(
    @Body(new ZodValidationPipe(passkeyOptionsSchema)) dto: OptionsDto,
  ): ReturnType<PasskeyLoginHandler['createOptions']> {
    return this.handler.createOptions(dto.email, dto.deviceId);
  }

  @Post('verify')
  @Throttle(THROTTLE_AUTH)
  @HttpCode(HttpStatus.OK)
  async verify(
    @Body(new ZodValidationPipe(passkeyVerifySchema)) dto: VerifyDto,
    @Res({ passthrough: true })
    response: Pick<Response, 'cookie' | 'setHeader'>,
  ): Promise<PasskeyAuthVerifyResponseDto> {
    const result = await this.handler.verify(
      dto.email,
      dto.challenge,
      dto.assertion,
    );
    refreshTokenCookie.set(response, result.refreshToken);
    return {
      accessToken: result.accessToken,
      user: result.user,
    };
  }
}
