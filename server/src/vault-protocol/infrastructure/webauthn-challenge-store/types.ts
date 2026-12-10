export interface ChallengeInput {
  readonly userId: string;
  readonly vaultId?: string;
  readonly deviceId: string;
  readonly type: 'registration' | 'authentication' | 'login';
}
