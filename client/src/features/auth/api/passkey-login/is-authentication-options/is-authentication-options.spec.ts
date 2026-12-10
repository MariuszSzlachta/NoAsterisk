import { describe, expect, it } from 'vitest';

import { isAuthenticationOptions } from '#features/auth/api/passkey-login/is-authentication-options';
import type { JsonObject } from '#shared/types/json-value';

const createValidOptions = (): JsonObject => ({
  challenge: 'challenge-value',
  rpId: 'example.com',
  timeout: 120_000,
  userVerification: 'required',
  allowCredentials: [
    {
      id: 'credential-id',
      type: 'public-key',
      transports: ['usb', 'internal'],
    },
  ],
  vaultContext: {
    accountId: 'account-1',
    workspaceId: 'workspace-1',
    vaultId: 'vault-1',
    keyId: 'key-1',
    deviceId: 'device-1',
  },
});

describe('isAuthenticationOptions', () => {
  it('accepts a complete authentication options payload', () => {
    expect(isAuthenticationOptions(createValidOptions())).toBe(true);
  });

  it('accepts a challenge with optional fields omitted', () => {
    expect(isAuthenticationOptions({ challenge: 'challenge-value' })).toBe(
      true,
    );
  });

  it('rejects non-object payloads and empty challenges', () => {
    expect(isAuthenticationOptions(null)).toBe(false);
    expect(
      isAuthenticationOptions({ ...createValidOptions(), challenge: '' }),
    ).toBe(false);
  });

  it('rejects challenge values beyond the allowed length', () => {
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        challenge: 'c'.repeat(16_385),
      }),
    ).toBe(false);
  });

  it('rejects non-string and oversized relying party identifiers', () => {
    expect(isAuthenticationOptions({ ...createValidOptions(), rpId: 42 })).toBe(
      false,
    );
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        rpId: 'r'.repeat(254),
      }),
    ).toBe(false);
  });

  it('rejects invalid timeouts', () => {
    expect(
      isAuthenticationOptions({ ...createValidOptions(), timeout: 'soon' }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({ ...createValidOptions(), timeout: 1.5 }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({ ...createValidOptions(), timeout: 0 }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({ ...createValidOptions(), timeout: 120_001 }),
    ).toBe(false);
  });

  it('rejects unsupported user verification requirements', () => {
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        userVerification: 'optional',
      }),
    ).toBe(false);
  });

  it('rejects invalid allowed credential entries and transports', () => {
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        allowCredentials: 'credential-id',
      }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        allowCredentials: [{ id: '', type: 'public-key' }],
      }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        allowCredentials: [{ id: 'credential-id', type: 'password' }],
      }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        allowCredentials: [
          { id: 'credential-id', type: 'public-key', transports: 'usb' },
        ],
      }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        allowCredentials: [
          {
            id: 'credential-id',
            type: 'public-key',
            transports: ['wifi'],
          },
        ],
      }),
    ).toBe(false);
  });

  it('rejects incomplete or oversized vault contexts', () => {
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        vaultContext: 'context',
      }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        vaultContext: {
          accountId: 'a'.repeat(129),
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          keyId: 'key-1',
          deviceId: 'device-1',
        },
      }),
    ).toBe(false);
    expect(
      isAuthenticationOptions({
        ...createValidOptions(),
        vaultContext: {
          accountId: 'account-1',
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          keyId: 'key-1',
        },
      }),
    ).toBe(false);
  });
});
