export interface LogoutCommand {
  readonly userId: string;
}

export interface LogoutResult {
  readonly success: true;
}
