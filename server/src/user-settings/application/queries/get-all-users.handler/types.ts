export interface AdminUserDto {
  readonly id: string;
  readonly email: string;
  readonly role: 'Superuser' | 'Member' | 'Blocked';
  readonly workspaceId: string;
  readonly createdAt: string;
  readonly displayName: string | null;
}
