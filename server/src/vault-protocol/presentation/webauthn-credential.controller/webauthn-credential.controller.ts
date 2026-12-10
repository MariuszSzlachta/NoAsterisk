import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '@shared/auth/current-user.decorator';
import type { CurrentUserPayload } from '@shared/auth/current-user';
import { THROTTLE_SENSITIVE } from '@shared/presentation/throttle.constants';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import { WebauthnCredentialHandler } from '@vault-protocol/application/webauthn-credential.handler';
import { authenticationSchema } from '@vault-protocol/presentation/webauthn-credential.controller/authentication-schema';
import { contextSchema } from '@vault-protocol/presentation/webauthn-credential.controller/context-schema';
import { registrationSchema } from '@vault-protocol/presentation/webauthn-credential.controller/registration-schema';
import type {
  AuthenticationDto,
  ContextDto,
  RegistrationDto,
} from '@vault-protocol/presentation/webauthn-credential.controller/types';

@Controller('users/me/vault/webauthn/credentials')
export class WebauthnCredentialController {
  constructor(
    @Inject(WebauthnCredentialHandler)
    private readonly handler: Pick<
      WebauthnCredentialHandler,
      | 'createRegistrationOptions'
      | 'verifyRegistration'
      | 'list'
      | 'verifyAuthentication'
      | 'revoke'
    >,
  ) {}

  @Post('registration/options')
  @Throttle(THROTTLE_SENSITIVE)
  createOptions(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(contextSchema)) dto: ContextDto,
  ): ReturnType<WebauthnCredentialHandler['createRegistrationOptions']> {
    return this.handler.createRegistrationOptions(user, dto);
  }

  @Post('registration/verify')
  @Throttle(THROTTLE_SENSITIVE)
  async verify(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(registrationSchema)) dto: RegistrationDto,
  ): Promise<{ readonly status: 'registered' }> {
    await this.handler.verifyRegistration(user, {
      ...dto,
      credential: {
        ...dto.credential,
        response: dto.credential.response,
        clientExtensionResults: {},
      },
    });
    return { status: 'registered' };
  }

  @Get()
  list(
    @CurrentUser() user: CurrentUserPayload,
  ): ReturnType<WebauthnCredentialHandler['list']> {
    return this.handler.list(user);
  }

  @Post('authentication/verify')
  @Throttle(THROTTLE_SENSITIVE)
  async verifyAuthentication(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(authenticationSchema)) dto: AuthenticationDto,
  ): Promise<{ readonly status: 'verified'; readonly accessToken: string }> {
    const result = await this.handler.verifyAuthentication(user, dto);
    return { status: 'verified', ...result };
  }

  @Delete(':credentialId')
  @Throttle(THROTTLE_SENSITIVE)
  async revoke(
    @CurrentUser() user: CurrentUserPayload,
    @Param('credentialId') credentialId: string,
  ): Promise<{ readonly status: 'revoked' }> {
    if (credentialId.length === 0 || credentialId.length > 1024) {
      throw new Error('Invalid credential');
    }

    await this.handler.revoke(user, credentialId);
    return { status: 'revoked' };
  }
}
