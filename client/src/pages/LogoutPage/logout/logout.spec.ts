import { beforeEach, describe, expect, it, vi } from 'vitest';

import { logout } from '#pages/LogoutPage/logout';

const mocks = vi.hoisted(() => ({
  lock: vi.fn<() => void>(),
  clearHandoff: vi.fn<() => void>(),
  clearTokens: vi.fn<() => void>(),
  fetch: vi.fn<typeof fetch>(),
}));

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: { lock: mocks.lock },
}));
vi.mock('#shared/adapters/webauthn/passkey-unlock-handoff', () => ({
  passkeyUnlockHandoff: { clear: mocks.clearHandoff },
}));
vi.mock('#shared/api/auth-tokens', () => ({
  authTokens: { clear: mocks.clearTokens },
}));

describe('logout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', mocks.fetch);
    mocks.fetch
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ accessToken: 'access-token' }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
  });

  it('refreshes the session, logs out, and clears local credentials', async () => {
    await expect(logout()).resolves.toBe('done');

    expect(mocks.fetch.mock.calls[1]?.[0]).toBe('/api/users/me/logout');
    expect(mocks.fetch.mock.calls[1]?.[1]?.headers).toEqual({
      'Content-Type': 'application/json',
      Authorization: 'Bearer access-token',
    });
    expect(mocks.lock).toHaveBeenCalledOnce();
    expect(mocks.clearHandoff).toHaveBeenCalledOnce();
    expect(mocks.clearTokens).toHaveBeenCalledOnce();
  });
});
