import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { authTokens } from '#shared/api/auth-tokens';
import { ApiError, HttpClient, NetworkError } from '#shared/api/http-client';
import { getArrayEntry } from '#shared/lib/get-array-entry';
import type { JsonValue } from '#shared/types/json-value';

const createMockResponse = (
  body: Record<string, JsonValue>,
  status = 200,
): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('HttpClient', () => {
  const tokenProvider = vi.fn<() => string | undefined>();
  const client = new HttpClient('/api', tokenProvider);

  beforeEach(() => {
    tokenProvider.mockReturnValue('test-token');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ ok: true }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports network failures without treating them as HTTP errors', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('failed to fetch'));
    await expect(client.get('/users')).rejects.toBeInstanceOf(NetworkError);
  });

  it('preserves the token when refresh cannot reach the server', async () => {
    authTokens.setAccessToken('existing');
    vi.mocked(fetch)
      .mockResolvedValueOnce(createMockResponse({}, 401))
      .mockRejectedValueOnce(new TypeError('offline'));
    await expect(client.get('/users')).rejects.toBeInstanceOf(NetworkError);
    expect(authTokens.getAccessToken()).toBe('existing');
    authTokens.clear();
  });

  it('preserves abort errors instead of reporting a connection failure', async () => {
    const controller = new AbortController();
    controller.abort();
    const failure = new DOMException('Aborted', 'AbortError');
    vi.mocked(fetch).mockRejectedValueOnce(failure);
    await expect(
      client.get('/users', { signal: controller.signal }),
    ).rejects.toBe(failure);
  });

  describe('request construction', () => {
    it('prepends baseUrl to path', async () => {
      await client.get('/users');

      expect(fetch).toHaveBeenCalledWith(
        '/api/users',
        expect.objectContaining({ method: 'GET' }),
      );
    });

    it('includes Authorization header when token exists', async () => {
      await client.get('/users');

      const [, request] = getArrayEntry(vi.mocked(fetch).mock.calls, 0);
      expect(request?.headers).toEqual({
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-token',
      });
    });

    it('omits Authorization header when token is undefined', async () => {
      tokenProvider.mockReturnValue(undefined);

      await client.get('/users');

      const [, request] = getArrayEntry(vi.mocked(fetch).mock.calls, 0);
      expect(request?.headers).toEqual({ 'Content-Type': 'application/json' });
    });

    it('sets Content-Type to application/json', async () => {
      await client.get('/users');

      const [, request] = getArrayEntry(vi.mocked(fetch).mock.calls, 0);
      expect(request?.headers).toEqual({
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-token',
      });
    });
  });

  describe('HTTP methods', () => {
    it('sends GET without body', async () => {
      await client.get('/items');

      expect(fetch).toHaveBeenCalledWith(
        '/api/items',
        expect.objectContaining({ method: 'GET', body: undefined }),
      );
    });

    it('sends POST with JSON body', async () => {
      await client.post('/items', { name: 'test' });

      expect(fetch).toHaveBeenCalledWith(
        '/api/items',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ name: 'test' }),
        }),
      );
    });

    it('sends PATCH with JSON body', async () => {
      await client.patch('/items/1', { name: 'updated' });

      expect(fetch).toHaveBeenCalledWith(
        '/api/items/1',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ name: 'updated' }),
        }),
      );
    });

    it('sends DELETE without body', async () => {
      await client.delete('/items/1');

      expect(fetch).toHaveBeenCalledWith(
        '/api/items/1',
        expect.objectContaining({ method: 'DELETE', body: undefined }),
      );
    });

    it('sends DELETE with JSON body', async () => {
      await client.delete('/users/me', { password: 'secret' });

      expect(fetch).toHaveBeenCalledWith(
        '/api/users/me',
        expect.objectContaining({
          method: 'DELETE',
          body: JSON.stringify({ password: 'secret' }),
        }),
      );
    });
  });

  describe('response handling', () => {
    it('returns parsed JSON on success', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        createMockResponse({ data: 'value' }),
      );

      const result = await client.get('/test');

      expect(result).toEqual({ data: 'value' });
    });

    it('returns undefined on 204 No Content', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(null, { status: 204 }),
      );

      const result = await client.delete('/items/1');

      expect(result).toBeUndefined();
    });

    it('throws ApiError on non-ok response', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ message: 'Not found' }), {
          status: 404,
          statusText: 'Not Found',
        }),
      );

      await expect(client.get('/missing')).rejects.toThrow(ApiError);
    });

    it('ApiError contains status and body', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ message: 'Forbidden' }), {
          status: 403,
          statusText: 'Forbidden',
        }),
      );

      await expect(client.get('/secret')).rejects.toMatchObject({
        name: 'ApiError',
        status: 403,
        body: { message: 'Forbidden' },
      });
    });

    it('exposes a step-up response without trying to refresh the access token', async () => {
      vi.mocked(fetch).mockResolvedValue(
        createMockResponse({ code: 'STEP_UP_REQUIRED' }, 403),
      );

      await expect(client.post('/vault/confirm', {})).rejects.toMatchObject({
        status: 403,
        code: 'STEP_UP_REQUIRED',
      });
      expect(fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('options', () => {
    it('passes AbortSignal to fetch', async () => {
      const controller = new AbortController();

      await client.get('/test', { signal: controller.signal });

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ signal: controller.signal }),
      );
    });

    it('merges custom headers with defaults', async () => {
      await client.get('/test', { headers: { 'X-Custom': 'value' } });

      const [, request] = getArrayEntry(vi.mocked(fetch).mock.calls, 0);
      expect(request?.headers).toEqual({
        'Content-Type': 'application/json',
        'X-Custom': 'value',
        Authorization: 'Bearer test-token',
      });
    });

    it('omits Authorization header when skipAuth is true even if token exists', async () => {
      tokenProvider.mockReturnValue('existing-token');

      await client.post(
        '/auth/login',
        { email: 'a@b.com', password: 'x' },
        { skipAuth: true },
      );

      const [, request] = getArrayEntry(vi.mocked(fetch).mock.calls, 0);
      expect(request?.headers).toEqual({ 'Content-Type': 'application/json' });
    });
  });
});
