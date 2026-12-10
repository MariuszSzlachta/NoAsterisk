import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { assertFreshInteractiveAuth } from '@shared/auth/auth-freshness';
import {
  VAULT_SECURITY_REPOSITORY,
  type VaultSecurityRepository,
} from '@vault-protocol/domain/ports/vault-security';
import type { EnableHighSecurityCommand } from '@vault-protocol/application/enable-high-security.handler/types';

@Injectable()
export class EnableHighSecurityHandler {
  constructor(
    @Inject(VAULT_SECURITY_REPOSITORY)
    private readonly repository: VaultSecurityRepository,
  ) {}

  async execute(command: EnableHighSecurityCommand): Promise<void> {
    assertFreshInteractiveAuth(command.user);
    if (command.user.amr !== 'webauthn') {
      throw new ForbiddenException('Passkey step-up required');
    }

    if (!command.recoveryConfirmed) {
      throw new ForbiddenException('Recovery confirmation required');
    }

    if (command.passkeyEnvelope.length === 0) {
      throw new ForbiddenException('Passkey envelope is required');
    }

    await this.repository.enableHighSecurity({
      userId: command.user.userId,
      workspaceId: command.user.workspaceId,
      vaultId: command.vaultId,
      keyId: command.keyId,
      deviceId: command.deviceId,
      passkeyEnvelope: command.passkeyEnvelope,
    });
  }

  async enablePasskeyUnlock(command: EnableHighSecurityCommand): Promise<void> {
    assertFreshInteractiveAuth(command.user);
    if (command.user.amr !== 'webauthn') {
      throw new ForbiddenException('Passkey step-up required');
    }

    if (!command.recoveryConfirmed) {
      throw new ForbiddenException('Recovery confirmation required');
    }

    if (command.passkeyEnvelope.length === 0) {
      throw new ForbiddenException('Passkey envelope is required');
    }

    await this.repository.enablePasskeyUnlock({
      userId: command.user.userId,
      workspaceId: command.user.workspaceId,
      vaultId: command.vaultId,
      keyId: command.keyId,
      deviceId: command.deviceId,
      passkeyEnvelope: command.passkeyEnvelope,
    });
  }

  async disable(command: EnableHighSecurityCommand): Promise<void> {
    assertFreshInteractiveAuth(command.user);
    if (command.user.amr !== 'webauthn') {
      throw new ForbiddenException('Passkey step-up required');
    }

    if (!command.recoveryConfirmed) {
      throw new ForbiddenException('Recovery confirmation required');
    }

    if (command.passkeyEnvelope.length === 0) {
      throw new ForbiddenException('Device envelope is required');
    }

    await this.repository.disableHighSecurity({
      userId: command.user.userId,
      workspaceId: command.user.workspaceId,
      vaultId: command.vaultId,
      keyId: command.keyId,
      deviceId: command.deviceId,
      passkeyEnvelope: command.passkeyEnvelope,
    });
  }
}
