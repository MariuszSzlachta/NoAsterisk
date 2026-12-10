export interface UpdateProfileCommand {
  readonly userId: string;
  readonly displayName: string;
}

export interface UpdateProfileResult {
  readonly displayName: string | undefined;
}
