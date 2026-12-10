import type {
  WebauthnChallengeRecord,
  WebauthnChallengeType,
} from '@vault-protocol/domain/ports/webauthn-challenge-store/types';

export interface WebauthnChallengeStorePort {
  create(input: {
    readonly userId: string;
    readonly vaultId?: string;
    readonly deviceId: string;
    readonly type: WebauthnChallengeType;
  }): WebauthnChallengeRecord | Promise<WebauthnChallengeRecord>;
  consume(
    challenge: string,
    input: {
      readonly userId: string;
      readonly vaultId?: string;
      readonly deviceId: string;
      readonly type: WebauthnChallengeType;
    },
  ): WebauthnChallengeRecord | Promise<WebauthnChallengeRecord>;
}
