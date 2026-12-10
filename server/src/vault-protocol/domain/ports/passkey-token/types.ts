export interface PasskeyTokenPayload {
  readonly sub: string;
  readonly workspaceId: string;
  readonly role: string;
  readonly tokenVersion: number;
  readonly authTime?: number;
  readonly amr?: 'password' | 'webauthn';
  readonly vaultUnlockGrant?: string;
}
