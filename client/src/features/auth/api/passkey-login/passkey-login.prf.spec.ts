import { afterEach, describe, expect, it, vi } from 'vitest';

import { passkeyLogin } from '#features/auth/api/passkey-login';
import type { encryptedPersistence } from '#shared/adapters/persistence';
import type { allowlistedWebauthnDto } from '#shared/adapters/webauthn/allowlisted-webauthn-dto';
import type { passkeyPrf } from '#shared/adapters/webauthn/passkey-prf';
import type { createPasskeyPrfSalt } from '#shared/adapters/webauthn/passkey-prf-salt';
import { passkeyUnlockHandoff } from '#shared/adapters/webauthn/passkey-unlock-handoff';
import type { apiClient } from '#shared/api';
import type { authTokens } from '#shared/api/auth-tokens';
import type { vaultDeviceId } from '#shared/api/vault-protocol/device-id';

const post = vi.hoisted(() => vi.fn<typeof apiClient.post>());
const serializeAssertion = vi.hoisted(() =>
  vi.fn<typeof allowlistedWebauthnDto.serializeAssertion>(),
);
const setAccountContext = vi.hoisted(() =>
  vi.fn<typeof encryptedPersistence.setAccountContext>(),
);
const setAccessToken = vi.hoisted(() =>
  vi.fn<typeof authTokens.setAccessToken>(),
);
const getDeviceId = vi.hoisted(() =>
  vi.fn<typeof vaultDeviceId.get>(() => 'device-1'),
);
const runPrf = vi.hoisted(() => vi.fn<typeof passkeyPrf.run>());
const createSalt = vi.hoisted(() =>
  vi.fn<typeof createPasskeyPrfSalt>().mockResolvedValue(new Uint8Array(32)),
);

vi.mock('#shared/api', () => ({ apiClient: { post } }));
vi.mock('#shared/api/auth-tokens', () => ({ authTokens: { setAccessToken } }));
vi.mock('#shared/api/vault-protocol/device-id', () => ({
  vaultDeviceId: { get: getDeviceId },
}));
vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: { setAccountContext },
}));
vi.mock('#shared/adapters/webauthn/passkey-prf', () => ({
  passkeyPrf: { run: runPrf },
}));
vi.mock('#shared/adapters/webauthn/allowlisted-webauthn-dto', () => ({
  allowlistedWebauthnDto: { serializeAssertion },
}));
vi.mock('#shared/adapters/webauthn/passkey-prf-salt', () => ({
  createPasskeyPrfSalt: createSalt,
}));

describe('passkeyLogin PRF handoff', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    passkeyUnlockHandoff.clear();
  });

  it('keeps the PRF key client-only and hands it to the same login unlock', async () => {
    const prfKey = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    const assertion: ReturnType<
      typeof allowlistedWebauthnDto.serializeAssertion
    > = {
      id: 'credential-1',
      rawId: 'AA',
      type: 'public-key',
      response: {
        clientDataJSON: 'AA',
        authenticatorData: 'AA',
        signature: 'AA',
      },
    };
    runPrf.mockResolvedValue({
      credentialId: 'credential-1',
      prfKey,
      assertion,
    });
    vi.stubGlobal('navigator', {
      credentials: { get: vi.fn<CredentialsContainer['get']>() },
    });
    post
      .mockResolvedValueOnce({
        challenge: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
        rpId: 'localhost',
        userVerification: 'required',
        allowCredentials: [
          { id: 'AQID', type: 'public-key', transports: ['usb'] },
        ],
        vaultContext: {
          accountId: 'account-1',
          workspaceId: 'workspace-1',
          vaultId: 'vault-1',
          keyId: 'key-1',
          deviceId: 'device-1',
        },
      })
      .mockResolvedValueOnce({
        accessToken: 'access-token',
        user: {
          id: 'account-1',
          email: 'owner@example.com',
          role: 'Member',
          workspaceId: 'workspace-1',
        },
      });

    await expect(passkeyLogin.run('owner@example.com')).resolves.toMatchObject({
      accessToken: 'access-token',
    });
    expect(post).toHaveBeenNthCalledWith(
      1,
      '/auth/passkey/options',
      { email: 'owner@example.com', deviceId: 'device-1' },
      { skipAuth: true },
    );
    expect(post).toHaveBeenNthCalledWith(
      2,
      '/auth/passkey/verify',
      expect.objectContaining({ assertion }),
      { skipAuth: true },
    );
    expect(runPrf).toHaveBeenCalledWith(
      expect.objectContaining({
        credentialIds: [new Uint8Array([1, 2, 3])],
      }),
    );
    expect(JSON.stringify(post.mock.calls)).not.toContain('prfKey');
    const context = {
      accountId: 'account-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
    };
    expect(passkeyUnlockHandoff.consume(context)).toMatchObject({
      credentialId: 'credential-1',
      prfKey,
    });
    expect(passkeyUnlockHandoff.consume(context)).toBeUndefined();
  });

  it('uses the browser assertion when the response does not request PRF', async () => {
    const assertion: ReturnType<
      typeof allowlistedWebauthnDto.serializeAssertion
    > = {
      id: 'credential-2',
      rawId: 'BAUG',
      type: 'public-key',
      response: {
        clientDataJSON: 'AA',
        authenticatorData: 'AA',
        signature: 'AA',
      },
    };
    const getCredential = vi.fn<CredentialsContainer['get']>();
    getCredential.mockResolvedValue(null);
    serializeAssertion.mockReturnValue(assertion);
    vi.stubGlobal('navigator', { credentials: { get: getCredential } });
    post
      .mockResolvedValueOnce({
        challenge: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
        rpId: 'localhost',
        timeout: 60_000,
        userVerification: 'required',
        allowCredentials: [
          { id: 'AQID', type: 'public-key' },
          { id: 'BAUG', type: 'public-key', transports: ['usb'] },
        ],
      })
      .mockResolvedValueOnce({
        accessToken: 'access-token',
        user: {
          id: 'account-2',
          email: 'owner@example.com',
          role: 'Member',
          workspaceId: 'workspace-2',
        },
      });

    await expect(passkeyLogin.run('owner@example.com')).resolves.toMatchObject({
      accessToken: 'access-token',
    });
    expect(getCredential).toHaveBeenCalledOnce();
    const requestOptions = getCredential.mock.calls[0]?.[0];
    expect(requestOptions?.publicKey?.allowCredentials).toEqual([
      {
        id: new Uint8Array([1, 2, 3]).buffer,
        type: 'public-key',
        transports: undefined,
      },
      {
        id: new Uint8Array([4, 5, 6]).buffer,
        type: 'public-key',
        transports: ['usb'],
      },
    ]);
    expect(serializeAssertion).toHaveBeenCalledWith(null);
    expect(runPrf).not.toHaveBeenCalled();
  });

  it('rejects malformed allowCredentials before invoking the WebAuthn API', async () => {
    vi.stubGlobal('navigator', {
      credentials: { get: vi.fn<CredentialsContainer['get']>() },
    });
    post.mockResolvedValueOnce({
      challenge: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      allowCredentials: [{ id: 'AA', type: 'not-public-key' }],
    });

    await expect(passkeyLogin.run('owner@example.com')).rejects.toThrow(
      'Invalid passkey options',
    );
  });

  it('rejects a challenge that is not exactly 32 bytes', async () => {
    vi.stubGlobal('navigator', {
      credentials: { get: vi.fn<CredentialsContainer['get']>() },
    });
    post.mockResolvedValueOnce({ challenge: 'AA' });

    await expect(passkeyLogin.run('owner@example.com')).rejects.toThrow(
      'Invalid passkey challenge',
    );
  });

  it('rejects an oversized vault context before passkey ceremony', async () => {
    vi.stubGlobal('navigator', {
      credentials: { get: vi.fn<CredentialsContainer['get']>() },
    });
    post.mockResolvedValueOnce({
      challenge: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      vaultContext: {
        accountId: 'a'.repeat(129),
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
      },
    });

    await expect(passkeyLogin.run('owner@example.com')).rejects.toThrow(
      'Invalid passkey options',
    );
  });
});
