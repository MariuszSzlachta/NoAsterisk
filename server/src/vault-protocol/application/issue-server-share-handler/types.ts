import type { CurrentUserPayload } from '@shared/auth/current-user';

export interface IssueServerShareCommand {
  readonly user: CurrentUserPayload;
  readonly deviceId: string;
}

export interface IssueServerShareResult {
  readonly serverShare: string;
  readonly expiresAt: string;
}
