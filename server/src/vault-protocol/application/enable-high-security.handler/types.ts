import type { CurrentUserPayload } from '@shared/auth/current-user';

export interface EnableHighSecurityCommand {
  readonly user: CurrentUserPayload;
  readonly vaultId: string;
  readonly keyId: string;
  readonly deviceId: string;
  readonly passkeyEnvelope: string;
  readonly recoveryConfirmed: boolean;
}
