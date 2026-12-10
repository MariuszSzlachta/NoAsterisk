export interface TokenPayload {
  readonly sub: string;
  readonly workspaceId: string;
  readonly role: string;
  readonly tokenVersion: number;
  readonly authTime?: number;
  readonly amr?: 'password' | 'webauthn';
  readonly vaultUnlockGrant?: string;
}

export type TokenJsonValue =
  | string
  | number
  | boolean
  | null
  | readonly TokenJsonValue[]
  | { readonly [key: string]: TokenJsonValue };

export type TokenClaims = Readonly<Record<string, TokenJsonValue>>;
