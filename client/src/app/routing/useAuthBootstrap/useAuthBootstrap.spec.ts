import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useAuthBootstrap } from '#app/routing/useAuthBootstrap/useAuthBootstrap';
import { authTokens } from '#shared/api/auth-tokens';

describe('authentication bootstrap', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    authTokens.clear();
  });

  it('offers retry after a network failure and authenticates after reconnecting', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ accessToken: 'test-token' }), {
          status: 200,
        }),
      );
    const { result } = renderHook(() => useAuthBootstrap());
    await waitFor(() => {
      expect(result.current.connectionError).toBe(true);
    });
    expect(result.current.isAuthenticated).toBe(false);
    act(() => {
      result.current.retry();
    });
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });
    expect(result.current.connectionError).toBe(false);
  });

  it('treats a rejected refresh session as signed out', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('{}', { status: 401 }),
    );
    const { result } = renderHook(() => useAuthBootstrap());
    await waitFor(() => {
      expect(result.current.isBootstrapped).toBe(true);
    });
    expect(result.current.connectionError).toBe(false);
    expect(result.current.isAuthenticated).toBe(false);
  });
});
