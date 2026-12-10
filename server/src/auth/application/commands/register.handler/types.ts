export interface RegisterCommand {
  readonly email: string;
  readonly password: string;
  readonly inviteCode?: string;
  readonly privacyPolicyVersion: string;
  readonly termsVersion: string;
}
