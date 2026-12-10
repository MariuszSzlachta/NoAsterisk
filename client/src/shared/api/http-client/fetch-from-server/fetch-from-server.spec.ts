import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchFromServer } from '#shared/api/http-client/fetch-from-server';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchFromServer', () => {
  it('wraps network failures while preserving the original cause', async () => {
    const failure = new TypeError('offline');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(failure);

    await expect(fetchFromServer('/resource', {})).rejects.toMatchObject({
      name: 'NetworkError',
      cause: failure,
    });
  });

  it('preserves an abort rejection without wrapping it', async () => {
    const controller = new AbortController();
    controller.abort();
    const failure = new DOMException('Aborted', 'AbortError');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(failure);

    await expect(
      fetchFromServer('/resource', { signal: controller.signal }),
    ).rejects.toBe(failure);
  });

  it('returns the original response', async () => {
    const response = new Response('ok');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);

    await expect(fetchFromServer('/resource', {})).resolves.toBe(response);
  });
});
