import { randomBytes } from 'node:crypto';
import type {
  WebauthnChallengeRecord,
  WebauthnChallengeStorePort,
} from '@vault-protocol/domain/ports/webauthn-challenge-store';
import { webauthnChallengeByteLength } from '@vault-protocol/infrastructure/webauthn-challenge-byte-length';
import { webauthnChallengeTtlMs } from '@vault-protocol/infrastructure/webauthn-challenge-ttl';

import type { ChallengeInput } from '@vault-protocol/infrastructure/webauthn-challenge-store/types';

export class WebauthnChallengeStore implements WebauthnChallengeStorePort {
  private readonly records = new Map<string, WebauthnChallengeRecord>();

  create(input: ChallengeInput, now = Date.now()): WebauthnChallengeRecord {
    const challenge = randomBytes(webauthnChallengeByteLength).toString(
      'base64url',
    );
    const record = {
      ...input,
      challenge,
      expiresAt: now + webauthnChallengeTtlMs,
    };
    this.records.set(challenge, record);
    return record;
  }

  consume(
    challenge: string,
    input: ChallengeInput,
    now = Date.now(),
  ): WebauthnChallengeRecord {
    const record = this.records.get(challenge);
    this.records.delete(challenge);
    if (
      record === undefined ||
      record.expiresAt < now ||
      record.userId !== input.userId ||
      record.vaultId !== input.vaultId ||
      record.deviceId !== input.deviceId ||
      record.type !== input.type
    ) {
      throw new Error('Invalid WebAuthn challenge');
    }

    return record;
  }
}
