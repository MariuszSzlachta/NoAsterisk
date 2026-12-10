import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDeviceId } from '#shared/api/vault-protocol/device-id/create-device-id';

describe('createDeviceId', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('uses the browser UUID generator when available', () => {
    vi.stubGlobal('crypto', {
      randomUUID: vi.fn<() => string>(() => 'device-uuid'),
    });

    expect(createDeviceId()).toBe('device-uuid');
  });

  it('creates a hexadecimal identifier from secure random bytes as fallback', () => {
    vi.stubGlobal('crypto', {
      getRandomValues: vi.fn<(bytes: Uint8Array) => Uint8Array>((bytes) =>
        bytes.fill(15),
      ),
    });

    expect(createDeviceId()).toBe('0f'.repeat(16));
  });
});
