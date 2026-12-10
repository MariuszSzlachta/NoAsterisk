import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { assertFreshInteractiveAuth } from '@shared/auth/auth-freshness';
import type { CurrentUserPayload } from '@shared/auth/current-user';
import { parseJsonValue } from '@shared/application/parse-json-value';
import {
  VAULT_ENROLLMENT_REPOSITORY,
  type VaultEnrollmentConfirmation,
  type VaultEnrollmentRequest,
  type VaultEnrollmentRepository,
} from '@vault-protocol/domain/ports/vault-enrollment';
import type { PrepareCommand } from '@vault-protocol/application/vault-enrollment-handler/types';
import { isPublicSigningJwk } from '@vault-protocol/application/vault-enrollment-handler/validate-public-signing-jwk';

@Injectable()
export class VaultEnrollmentHandler {
  constructor(
    @Inject(VAULT_ENROLLMENT_REPOSITORY)
    private readonly repository: VaultEnrollmentRepository,
  ) {}

  async prepare(command: PrepareCommand): Promise<{
    readonly challenge: string;
    readonly serverShare: string;
    readonly expiresAt: string;
  }> {
    assertFreshInteractiveAuth(command.user);
    if (!command.recoveryConfirmed) {
      throw new ForbiddenException('Recovery confirmation required');
    }

    if (command.deviceId.length === 0) {
      throw new ForbiddenException('Device ID is required');
    }

    const prepared = await this.repository.prepare(
      command.user.userId,
      command.user.workspaceId,
      command.deviceId,
      command.vaultId,
    );
    return {
      challenge: prepared.challenge,
      serverShare: Buffer.from(prepared.serverShare).toString('base64'),
      expiresAt: prepared.expiresAt,
    };
  }

  async finalize(
    user: CurrentUserPayload,
    request: VaultEnrollmentRequest,
  ): Promise<void> {
    assertFreshInteractiveAuth(user);
    if (
      user.userId !== request.userId ||
      user.workspaceId !== request.workspaceId
    ) {
      throw new ForbiddenException('Enrollment context mismatch');
    }

    const publicKey = parseJsonValue(request.signingPublicKey);
    if (!isPublicSigningJwk(publicKey)) {
      throw new ForbiddenException('Invalid device signing key');
    }

    await this.repository.finalize(request);
  }

  async confirm(
    user: CurrentUserPayload,
    request: VaultEnrollmentConfirmation,
  ): Promise<void> {
    assertFreshInteractiveAuth(user);
    if (
      user.userId !== request.userId ||
      user.workspaceId !== request.workspaceId
    ) {
      throw new ForbiddenException('Enrollment context mismatch');
    }

    await this.repository.confirm(request);
  }
}
