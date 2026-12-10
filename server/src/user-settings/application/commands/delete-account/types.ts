export interface DeleteAccountCommand {
  readonly userId: string;
  readonly workspaceId: string;
  readonly password: string;
}

export interface DeleteAccountResult {
  readonly success: true;
}
