import { Body, Controller, Inject, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '@shared/auth/current-user.decorator';
import type { CurrentUserPayload } from '@shared/auth/current-user';
import { THROTTLE_SENSITIVE } from '@shared/presentation/throttle.constants';
import { ZodValidationPipe } from '@shared/presentation/zod-validation.pipe';
import { EnableHighSecurityHandler } from '@vault-protocol/application/enable-high-security.handler';
import { disableSchema } from '@vault-protocol/presentation/vault-security.controller/disable-schema';
import { enableSchema } from '@vault-protocol/presentation/vault-security.controller/enable-schema';
import type {
  DisableDto,
  EnableDto,
} from '@vault-protocol/presentation/vault-security.controller/types';

@Controller('users/me/vault/security')
export class VaultSecurityController {
  constructor(
    @Inject(EnableHighSecurityHandler)
    private readonly enableHighSecurity: Pick<
      EnableHighSecurityHandler,
      'execute' | 'enablePasskeyUnlock' | 'disable'
    >,
  ) {}

  @Post('high-security/enable')
  @Throttle(THROTTLE_SENSITIVE)
  async enable(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(enableSchema)) dto: EnableDto,
  ): Promise<{ readonly status: 'enabled' }> {
    await this.enableHighSecurity.execute({ user, ...dto });
    return { status: 'enabled' };
  }

  @Post('passkey/enable')
  @Throttle(THROTTLE_SENSITIVE)
  async enablePasskey(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(enableSchema)) dto: EnableDto,
  ): Promise<{ readonly status: 'enabled' }> {
    await this.enableHighSecurity.enablePasskeyUnlock({ user, ...dto });
    return { status: 'enabled' };
  }

  @Post('high-security/disable')
  @Throttle(THROTTLE_SENSITIVE)
  async disable(
    @CurrentUser() user: CurrentUserPayload,
    @Body(new ZodValidationPipe(disableSchema)) dto: DisableDto,
  ): Promise<{ readonly status: 'disabled' }> {
    await this.enableHighSecurity.disable({
      user,
      vaultId: dto.vaultId,
      keyId: dto.keyId,
      deviceId: dto.deviceId,
      passkeyEnvelope: dto.deviceEnvelope,
      recoveryConfirmed: dto.recoveryConfirmed,
    });
    return { status: 'disabled' };
  }
}
