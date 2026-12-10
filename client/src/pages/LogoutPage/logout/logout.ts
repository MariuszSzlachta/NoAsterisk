import { encryptedPersistence } from '#shared/adapters/persistence';
import { passkeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff';
import { authTokens } from '#shared/api/auth-tokens';
import { isJsonObject } from '#shared/lib/is-json-object';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const logout = async (): Promise<'done' | 'failed'> => {
  try {
    const refresh = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      cache: 'no-store',
      body: '{}',
    });
    if (!refresh.ok) {
      throw new Error('Session refresh failed');
    }

    const body = parseJsonValue(await refresh.text());
    if (!isJsonObject(body) || typeof body.accessToken !== 'string') {
      throw new Error('Session refresh returned no access token');
    }

    const response = await fetch('/api/users/me/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${body.accessToken}`,
      },
      credentials: 'include',
      cache: 'no-store',
      body: '{}',
    });
    if (!response.ok) {
      throw new Error('Server logout failed');
    }

    return 'done';
  } catch {
    return 'failed';
  } finally {
    try {
      encryptedPersistence.lock();
    } catch {
      // Continue clearing the browser session even if vault locking fails.
    }
    passkeyUnlockHandoff.clear();
    authTokens.clear();
  }
};
