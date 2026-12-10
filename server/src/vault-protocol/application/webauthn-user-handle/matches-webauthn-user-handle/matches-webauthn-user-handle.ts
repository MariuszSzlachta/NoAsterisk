import { encodeWebauthnUserHandle } from '@vault-protocol/application/webauthn-user-handle/encode-webauthn-user-handle';

export const matchesWebauthnUserHandle = (
  userId: string,
  userHandle: string | undefined,
): boolean =>
  userHandle === undefined || userHandle === encodeWebauthnUserHandle(userId);
