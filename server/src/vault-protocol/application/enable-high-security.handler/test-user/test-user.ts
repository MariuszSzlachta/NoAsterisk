import type { CurrentUserPayload } from '@shared/auth/current-user';

export const enableHighSecurityTestUser: CurrentUserPayload = {
  userId: 'user-1',
  workspaceId: 'workspace-1',
  role: 'Member',
  authTime: Date.now(),
  amr: 'webauthn',
};
