import type { CurrentUserPayload } from '@shared/auth/current-user';

export interface PrepareCommand {
  readonly user: CurrentUserPayload;
  readonly deviceId: string;
  readonly vaultId?: string;
  readonly recoveryConfirmed: boolean;
}
