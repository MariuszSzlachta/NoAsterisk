import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { getPasskeyLoginConfiguration } from '@vault-protocol/application/passkey-login-configuration';
import type {
  PasskeyAssertion,
  PasskeyLoginResult,
} from '@vault-protocol/application/passkey-login.handler/types';
import { WEBAUTHN_CHALLENGE_STORE } from '@vault-protocol/domain/ports/webauthn-challenge-store';
import type { WebauthnChallengeStorePort } from '@vault-protocol/domain/ports/webauthn-challenge-store';
import {
  PASSKEY_TOKEN_PORT,
  type PasskeyTokenPayload,
  type PasskeyTokenPort,
} from '@vault-protocol/domain/ports/passkey-token';
import {
  WEBAUTHN_AUTHENTICATION_OPTIONS_PORT,
  type WebauthnAuthenticationOptions,
  type WebauthnAuthenticationOptionsPort,
} from '@vault-protocol/domain/ports/webauthn-authentication-options.port';
import {
  PASSKEY_USER_REPOSITORY,
  type PasskeyUserRepository,
} from '@vault-protocol/domain/ports/passkey-user.repository';
import {
  WEBAUTHN_CREDENTIAL_REPOSITORY,
  type WebauthnCredentialRepository,
} from '@vault-protocol/domain/ports/webauthn-credential.repository';
import { WEBAUTHN_VERIFIER } from '@vault-protocol/domain/ports/webauthn-verifier';
import type { WebauthnVerifierPort } from '@vault-protocol/domain/ports/webauthn-verifier';
import { webauthnUserHandle } from '@vault-protocol/application/webauthn-user-handle';

@Injectable()
export class PasskeyLoginHandler {
  constructor(
    @Inject(PASSKEY_USER_REPOSITORY)
    private readonly users: PasskeyUserRepository,
    @Inject(WEBAUTHN_CHALLENGE_STORE)
    private readonly challenges: WebauthnChallengeStorePort,
    @Inject(WEBAUTHN_CREDENTIAL_REPOSITORY)
    private readonly credentials: WebauthnCredentialRepository,
    @Inject(WEBAUTHN_VERIFIER)
    private readonly verifier: WebauthnVerifierPort,
    @Inject(WEBAUTHN_AUTHENTICATION_OPTIONS_PORT)
    private readonly authenticationOptions: WebauthnAuthenticationOptionsPort,
    @Inject(PASSKEY_TOKEN_PORT) private readonly token: PasskeyTokenPort,
  ) {}

  async createOptions(
    email: string,
    _deviceId?: string,
  ): Promise<WebauthnAuthenticationOptions> {
    const configuration = getPasskeyLoginConfiguration();
    const user = await this.users.findByEmail(email);
    if (user === undefined || user.role === 'Blocked') {
      return this.authenticationOptions.createOptions({
        rpId: configuration.getRpId(),
      });
    }

    const challenge = await this.challenges.create({
      userId: user.id,
      deviceId: configuration.deviceId,
      type: 'login',
    });
    return this.authenticationOptions.createOptions({
      rpId: configuration.getRpId(),
      challenge: challenge.challenge,
    });
  }

  async verify(
    email: string,
    challenge: string,
    assertion: PasskeyAssertion,
  ): Promise<PasskeyLoginResult> {
    const configuration = getPasskeyLoginConfiguration();
    const user = await this.users.findByEmail(email);
    if (user === undefined || user.role === 'Blocked') {
      throw new BadRequestException('Passkey login rejected');
    }

    await this.challenges.consume(challenge, {
      userId: user.id,
      deviceId: configuration.deviceId,
      type: 'login',
    });
    const credential = await this.credentials.findActiveByCredentialId(
      assertion.id,
    );
    if (credential === undefined || credential.userId !== user.id) {
      throw new BadRequestException('Passkey login rejected');
    }

    if (!webauthnUserHandle.matches(user.id, assertion.response.userHandle)) {
      throw new BadRequestException('Passkey login rejected');
    }

    const verified = await this.verifier.verify(
      assertion,
      credential,
      challenge,
      configuration.getOrigin(),
      configuration.getRpId(),
    );
    await this.credentials.updateCounter(
      verified.credentialId,
      verified.newCounter,
    );
    const tokenPayload: PasskeyTokenPayload = {
      sub: user.id,
      workspaceId: user.workspaceId,
      role: user.role,
      tokenVersion: user.tokenVersion,
      authTime: Date.now(),
      amr: 'webauthn',
      vaultUnlockGrant: randomUUID(),
    };
    return {
      accessToken: this.token.sign(tokenPayload),
      refreshToken: this.token.signRefresh(tokenPayload),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        workspaceId: user.workspaceId,
      },
    };
  }
}
