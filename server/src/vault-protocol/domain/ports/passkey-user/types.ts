export type PasskeyUserRole = 'Superuser' | 'Member' | 'Blocked';

export interface PasskeyUser {
  readonly id: string;
  readonly email: string;
  readonly role: PasskeyUserRole;
  readonly workspaceId: string;
  readonly tokenVersion: number;
  readonly displayName?: string;
}
