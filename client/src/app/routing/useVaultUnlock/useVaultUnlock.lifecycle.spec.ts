import {
  act,
  renderHook,
  waitFor,
  type RenderHookResult,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { EnrollmentBootstrap } from '#app/routing/useVaultUnlock/enroll-vmk/types';
import { useVaultUnlock } from '#app/routing/useVaultUnlock/useVaultUnlock';
import type { PersistenceSessionSnapshot } from '#shared/adapters/persistence';
import type { EnrollmentTranscriptSnapshot } from '#shared/adapters/vault-protocol/enrollment-transcript';
import type {
  SignedTrustedPending,
  SignedTrustedResponse,
} from '#shared/adapters/vault-protocol/signed-trusted-enrollment/types';
import type {
  EnrollmentContext,
  TrustedDeviceRequest,
  TrustedDeviceResponse,
} from '#shared/adapters/vault-protocol/trusted-device-enrollment';
import { allowlistedWebauthnDto } from '#shared/adapters/webauthn/allowlisted-webauthn-dto';
import { NetworkError } from '#shared/api';
import type {
  AvailableVaultBootstrapMetadata,
  EmptyVaultBootstrapMetadata,
  EnrollmentRequiredVaultBootstrapMetadata,
} from '#shared/api/vault-protocol/get-vault-bootstrap/types';
import { vaultDevices } from '#shared/api/vault-protocol/vault-devices';
import { productIdentity } from '#shared/config/product-identity/product-identity';

const mocks = vi.hoisted(() => ({
  bootstrapGet:
    vi.fn<
      typeof import('#shared/api/vault-protocol/vault-bootstrap').vaultBootstrap.get
    >(),
  consumeHandoff:
    vi.fn<
      typeof import('#shared/adapters/webauthn/passkey-unlock-handoff').passkeyUnlockHandoff.consume
    >(),
  createRecoveryBackup:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/recovery-backup').createRecoveryBackup
    >(),
  createSignedTrustedRequest:
    vi.fn<
      typeof import('#app/routing/useVaultUnlock/create-signed-trusted-request').createSignedTrustedRequest
    >(),
  enrollVmk:
    vi.fn<typeof import('#app/routing/useVaultUnlock/enroll-vmk').enrollVmk>(),
  getPersistenceSnapshot:
    vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.getSnapshot
    >(),
  issueServerShare:
    vi.fn<
      typeof import('#shared/api/vault-protocol/issue-server-share').issueServerShare
    >(),
  listDevices:
    vi.fn<
      typeof import('#shared/api/vault-protocol/vault-devices').vaultDevices.list
    >(),
  parseSignedTrustedQr:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/signed-trusted-qr').parseSignedTrustedQr
    >(),
  parseSignedTrustedResponse:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/signed-trusted-enrollment').parseSignedTrustedResponse
    >(),
  passkeyRun:
    vi.fn<
      typeof import('#shared/adapters/webauthn/vault-passkey-ceremony').vaultPasskeyCeremony.run
    >(),
  readVaultLocalShare:
    vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.readVaultLocalShare
    >(),
  recoverWithCode:
    vi.fn<
      typeof import('#app/routing/useVaultUnlock/recover-with-code').recoverWithCode
    >(),
  recoveryQrRender:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/recovery-qr').recoveryQr.render
    >(),
  renderSignedTrustedQr:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/signed-trusted-qr').renderSignedTrustedQr
    >(),
  restoreSignedTrustedApproval:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/signed-trusted-enrollment').restoreSignedTrustedApproval
    >(),
  resumePending:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/vault-rotation').vaultRotation.resumePending
    >(),
  subscribers: new Set<() => void>(),
  trustedPublicKeyIsValid:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/trusted-device-enrollment').trustedDeviceEnrollment.isP256PublicJwk
    >(),
  unlock:
    vi.fn<
      typeof import('#shared/adapters/vault-protocol/unlock-coordinator').unlockCoordinator.unlock
    >(),
  unlockWithVaultKeys:
    vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.unlockWithVaultKeys
    >(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#app/routing/useVaultUnlock/create-signed-trusted-request', () => ({
  createSignedTrustedRequest: mocks.createSignedTrustedRequest,
}));

vi.mock('#app/routing/useVaultUnlock/enroll-vmk', () => ({
  enrollVmk: mocks.enrollVmk,
}));

vi.mock('#app/routing/useVaultUnlock/hydrate-unlocked-vault', () => ({
  hydrateUnlockedVault:
    vi.fn<
      typeof import('#app/routing/useVaultUnlock/hydrate-unlocked-vault').hydrateUnlockedVault
    >(),
}));

vi.mock('#app/routing/useVaultUnlock/recover-with-code', () => ({
  recoverWithCode: mocks.recoverWithCode,
}));

vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    getSnapshot: mocks.getPersistenceSnapshot,
    readVaultLocalShare: mocks.readVaultLocalShare,
    subscribe: vi.fn<
      typeof import('#shared/adapters/persistence').encryptedPersistence.subscribe
    >((listener) => {
      mocks.subscribers.add(listener);
      return () => mocks.subscribers.delete(listener);
    }),
    unlockWithVaultKeys: mocks.unlockWithVaultKeys,
  },
}));

vi.mock('#shared/adapters/vault-protocol/recovery-backup', () => ({
  createRecoveryBackup: mocks.createRecoveryBackup,
}));

vi.mock('#shared/adapters/vault-protocol/recovery-qr', () => ({
  recoveryQr: { render: mocks.recoveryQrRender },
}));

vi.mock('#shared/adapters/vault-protocol/signed-trusted-enrollment', () => ({
  parseSignedTrustedResponse: mocks.parseSignedTrustedResponse,
  restoreSignedTrustedApproval: mocks.restoreSignedTrustedApproval,
}));

vi.mock('#shared/adapters/vault-protocol/signed-trusted-qr', () => ({
  parseSignedTrustedQr: mocks.parseSignedTrustedQr,
  renderSignedTrustedQr: mocks.renderSignedTrustedQr,
}));

vi.mock('#shared/adapters/vault-protocol/trusted-device-enrollment', () => ({
  trustedDeviceEnrollment: {
    isP256PublicJwk: mocks.trustedPublicKeyIsValid,
  },
}));

vi.mock('#shared/adapters/vault-protocol/unlock-coordinator', () => ({
  unlockCoordinator: { unlock: mocks.unlock },
}));

vi.mock('#shared/adapters/vault-protocol/vault-rotation', () => ({
  vaultRotation: { resumePending: mocks.resumePending },
}));

vi.mock('#shared/adapters/webauthn/passkey-unlock-handoff', () => ({
  passkeyUnlockHandoff: { consume: mocks.consumeHandoff },
}));

vi.mock('#shared/adapters/webauthn/vault-passkey-ceremony', () => ({
  vaultPasskeyCeremony: { run: mocks.passkeyRun },
}));

vi.mock('#shared/api/vault-protocol/issue-server-share', () => ({
  issueServerShare: mocks.issueServerShare,
}));

vi.mock('#shared/api/vault-protocol/vault-bootstrap', () => ({
  vaultBootstrap: { get: mocks.bootstrapGet },
}));

vi.mock('#shared/api/vault-protocol/vault-devices', () => ({
  vaultDevices: { list: mocks.listDevices },
}));

const lockedSnapshot: PersistenceSessionSnapshot = {
  status: 'locked',
  error: undefined,
  warning: undefined,
  storage: 'unknown',
};

const unlockedSnapshot: PersistenceSessionSnapshot = {
  ...lockedSnapshot,
  status: 'unlocked',
};

const availableBootstrap = (
  overrides: Partial<AvailableVaultBootstrapMetadata> = {},
): AvailableVaultBootstrapMetadata => ({
  status: 'available',
  protocolVersion: 2,
  cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
  vaultId: 'vault-1',
  keyId: 'key-1',
  deviceId: 'device-1',
  securityProfile: 'standard',
  deviceEnvelope: JSON.stringify({ header: {}, ciphertext: 'device' }),
  ...overrides,
});

const emptyBootstrapMetadata = (
  deviceId = 'device-1',
): EmptyVaultBootstrapMetadata => ({
  status: 'empty',
  protocolVersion: 2,
  cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
  deviceId,
});

const enrollmentRequiredBootstrapMetadata = (
  deviceId = 'device-1',
): EnrollmentRequiredVaultBootstrapMetadata => ({
  status: 'enrollment-required',
  protocolVersion: 2,
  cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
  deviceId,
});

type VaultDevice = Awaited<ReturnType<typeof vaultDevices.list>>[number];

const activeVaultDevice = (
  overrides: Partial<VaultDevice> = {},
): VaultDevice => ({
  deviceId: 'trusted-device',
  vaultId: 'vault-1',
  keyId: 'key-1',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  lastSeenAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

const trustedEnrollmentFixtures = (
  context: EnrollmentContext,
  signingKeyPair: CryptoKeyPair,
  privateKey: CryptoKey,
  signingPublicKey: JsonWebKey,
  ephemeralPublicKey: JsonWebKey,
): {
  readonly pending: SignedTrustedPending;
  readonly response: SignedTrustedResponse;
} => {
  const intent: Readonly<
    Extract<EnrollmentTranscriptSnapshot, { readonly purpose: 'trusted' }>
  > = {
    purpose: 'trusted',
    accountId: context.accountId,
    workspaceId: context.workspaceId,
    vaultId: context.vaultId,
    keyId: context.keyId,
    deviceId: context.newDeviceId,
    challenge: 'challenge-1',
    createdAt: Date.now(),
    expiresAt: Date.now() + 60_000,
    signingPublicKey: JSON.stringify(signingPublicKey),
    deviceEnvelope: 'opaque-device-envelope',
    oldDeviceId: context.oldDeviceId,
    newEphemeralPublicKey: JSON.stringify(ephemeralPublicKey),
    delegationDigest: 'delegation-digest',
  };
  const transferRequest: TrustedDeviceRequest = {
    ...context,
    formatVersion: 1,
    kind: 'budgetflow/trusted-device-qr',
    requestId: intent.challenge,
    newEphemeralPublicKey: ephemeralPublicKey,
  };
  const pendingRequest = {
    kind: 'budgetflow/trusted-device-qr-v2',
    formatVersion: 2,
    intent,
    transferRequest,
  } satisfies SignedTrustedPending['request'];
  const transferResponse: TrustedDeviceResponse = {
    ...context,
    formatVersion: 1,
    kind: 'budgetflow/trusted-device-qr',
    requestId: intent.challenge,
    oldEphemeralPublicKey: ephemeralPublicKey,
    signingPublicKey,
    nonce: 'nonce',
    ciphertext: 'opaque-ciphertext',
    signature: 'signature',
  };
  const response: SignedTrustedResponse = {
    kind: 'budgetflow/trusted-device-qr-v2',
    formatVersion: 2,
    intent,
    transferResponse,
    delegationSignature: 'delegation-signature',
  };

  return {
    pending: {
      request: pendingRequest,
      privateKey,
      signingKeyPair,
      prepared: { intent, serverShare: 'opaque-server-share' },
    },
    response,
  };
};

const passkeyAssertion = (
  credentialId: string,
): ReturnType<typeof allowlistedWebauthnDto.serializeAssertion> => ({
  id: credentialId,
  rawId: 'AA',
  type: 'public-key',
  response: {
    clientDataJSON: 'AA',
    authenticatorData: 'AA',
    signature: 'AA',
  },
});

const renderSubject = (
  snapshot = unlockedSnapshot,
  accountId = 'account-1',
  workspaceId = 'workspace-1',
): RenderHookResult<ReturnType<typeof useVaultUnlock>, undefined> =>
  renderHook<ReturnType<typeof useVaultUnlock>, undefined>(() =>
    useVaultUnlock(snapshot, accountId, workspaceId),
  );

class Deferred<Value> {
  private resolvePromise: (value: Value) => void = () => undefined;
  readonly promise: Promise<Value>;

  constructor() {
    this.promise = new Promise<Value>((resolve) => {
      this.resolvePromise = resolve;
    });
  }

  resolve(value: Value): void {
    this.resolvePromise(value);
  }
}

const createDeferred = <Value>(): Deferred<Value> => new Deferred<Value>();

describe('useVaultUnlock lifecycle', () => {
  beforeEach(async () => {
    const testKey = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const signingKeyPair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign', 'verify'],
    );
    const ephemeralKeyPair = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      ['deriveBits'],
    );
    const signingPublicKey = await crypto.subtle.exportKey(
      'jwk',
      signingKeyPair.publicKey,
    );
    const ephemeralPublicKey = await crypto.subtle.exportKey(
      'jwk',
      ephemeralKeyPair.publicKey,
    );
    vi.clearAllMocks();
    mocks.subscribers.clear();
    mocks.bootstrapGet.mockResolvedValue(availableBootstrap());
    mocks.consumeHandoff.mockReturnValue(undefined);
    mocks.readVaultLocalShare.mockResolvedValue(testKey);
    mocks.issueServerShare.mockImplementation(() =>
      Promise.resolve(new Uint8Array(32).fill(7)),
    );
    mocks.unlock.mockImplementation(() =>
      Promise.resolve({
        local: testKey,
        sync: testKey,
        check: testKey,
        method: 'split',
        vmk: new Uint8Array(32).fill(9),
      }),
    );
    mocks.unlockWithVaultKeys.mockResolvedValue(undefined);
    mocks.resumePending.mockResolvedValue(false);
    mocks.recoverWithCode.mockResolvedValue(undefined);
    mocks.createRecoveryBackup.mockImplementation(() =>
      Promise.resolve({
        code: 'BF2:recovery',
        vmk: new Uint8Array([1, 2, 3]),
        recoverySeed: new Uint8Array([4, 5, 6]),
      }),
    );
    mocks.recoveryQrRender.mockResolvedValue('<svg>recovery</svg>');
    mocks.enrollVmk.mockResolvedValue(undefined);
    mocks.listDevices.mockResolvedValue([]);
    mocks.trustedPublicKeyIsValid.mockReturnValue(true);
    mocks.createSignedTrustedRequest.mockImplementation((context) =>
      Promise.resolve(
        trustedEnrollmentFixtures(
          context,
          signingKeyPair,
          ephemeralKeyPair.privateKey,
          signingPublicKey,
          ephemeralPublicKey,
        ).pending,
      ),
    );
    mocks.renderSignedTrustedQr.mockResolvedValue('<svg>trusted</svg>');
    const signedTrustedFixtures = trustedEnrollmentFixtures(
      {
        accountId: 'account-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        oldDeviceId: 'old-device',
        newDeviceId: 'device-1',
      },
      signingKeyPair,
      ephemeralKeyPair.privateKey,
      signingPublicKey,
      ephemeralPublicKey,
    );
    mocks.parseSignedTrustedQr.mockReturnValue(signedTrustedFixtures.response);
    mocks.parseSignedTrustedResponse.mockReturnValue(
      signedTrustedFixtures.response,
    );
    mocks.restoreSignedTrustedApproval.mockImplementation(() =>
      Promise.resolve(new Uint8Array([8, 8, 8])),
    );
    mocks.getPersistenceSnapshot.mockReturnValue(unlockedSnapshot);
  });

  it('offers retry after the bootstrap request loses connectivity', async () => {
    mocks.bootstrapGet.mockRejectedValueOnce(
      new NetworkError(new TypeError('offline')),
    );
    const { result } = renderSubject(lockedSnapshot);
    await waitFor(() => {
      expect(result.current.error).toBe('connectionError.description');
    });
    expect(result.current.requiresRecovery).toBe(false);
    act(() => {
      result.current.handleRetry();
    });
    await waitFor(() => {
      expect(mocks.unlockWithVaultKeys).toHaveBeenCalledOnce();
    });
    expect(result.current.error).toBeUndefined();
  });

  it('automatically unlocks a standard vault and clears transient key material', async () => {
    const testKey = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    const serverShare = new Uint8Array(32).fill(7);
    const vmk = new Uint8Array(32).fill(9);
    mocks.issueServerShare.mockResolvedValue(serverShare);
    mocks.unlock.mockResolvedValue({
      local: testKey,
      sync: testKey,
      check: testKey,
      method: 'split',
      vmk,
    });

    renderSubject(lockedSnapshot);

    await waitFor(() => {
      expect(mocks.unlockWithVaultKeys).toHaveBeenCalledOnce();
    });
    expect(mocks.readVaultLocalShare).toHaveBeenCalledOnce();
    expect(mocks.unlock).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'standard',
        localShare: testKey,
      }),
    );
    expect(mocks.resumePending).toHaveBeenCalledOnce();
    expect([...vmk]).toEqual([
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0,
    ]);
    expect(serverShare.every((value) => value === 0)).toBe(true);
  });

  it('uses a high-security passkey ceremony without reading a local share', async () => {
    const prfKey = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(32),
      'AES-GCM',
      false,
      ['encrypt', 'decrypt'],
    );
    mocks.bootstrapGet.mockResolvedValue(
      availableBootstrap({
        securityProfile: 'high-security',
        deviceEnvelope: undefined,
        passkeyEnvelope: JSON.stringify({ header: {}, ciphertext: 'passkey' }),
      }),
    );
    mocks.passkeyRun.mockResolvedValue({
      credentialId: 'credential-1',
      prfKey,
      assertion: passkeyAssertion('credential-1'),
    });

    renderSubject(lockedSnapshot);

    await waitFor(() => {
      expect(mocks.unlock).toHaveBeenCalledOnce();
    });
    expect(mocks.readVaultLocalShare).not.toHaveBeenCalled();
    const unlockInput = mocks.unlock.mock.calls.at(-1)?.[0];
    expect(unlockInput?.mode).toBe('high-security');
    expect(unlockInput?.prfKey).toBe(prfKey);
    expect(unlockInput?.context.credentialId).toBe('credential-1');
  });

  it('falls back to the explicit standard envelope when a passkey ceremony fails', async () => {
    mocks.bootstrapGet.mockResolvedValue(
      availableBootstrap({
        passkeyEnvelope: JSON.stringify({ header: {}, ciphertext: 'passkey' }),
      }),
    );
    mocks.passkeyRun.mockRejectedValue(new Error('cancelled'));

    renderSubject(lockedSnapshot);

    await waitFor(() => {
      expect(mocks.unlock).toHaveBeenCalledOnce();
    });
    const unlockInput = mocks.unlock.mock.calls.at(-1)?.[0];
    expect(unlockInput?.mode).toBe('standard');
    expect(unlockInput?.localShare).toBeDefined();
  });

  it('fails closed when high-security handoff lacks a PRF key', async () => {
    mocks.bootstrapGet.mockResolvedValue(
      availableBootstrap({
        securityProfile: 'high-security',
        deviceEnvelope: undefined,
        passkeyEnvelope: '{}',
      }),
    );
    mocks.consumeHandoff.mockReturnValue({
      context: {
        accountId: 'account-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
      },
      credentialId: 'credential-1',
      prfKey: undefined,
    });

    const { result } = renderSubject(lockedSnapshot);

    await waitFor(() => {
      expect(result.current.error).toBe('vaultUnlock.errors.failed');
    });
    expect(mocks.unlock).not.toHaveBeenCalled();
  });

  it('fails closed when the high-security passkey ceremony is rejected', async () => {
    mocks.bootstrapGet.mockResolvedValue(
      availableBootstrap({
        securityProfile: 'high-security',
        deviceEnvelope: undefined,
        passkeyEnvelope: '{}',
      }),
    );
    mocks.passkeyRun.mockRejectedValue(new Error('cancelled'));

    const { result } = renderSubject(lockedSnapshot);

    await waitFor(() => {
      expect(result.current.error).toBe('vaultUnlock.errors.failed');
    });
    expect(mocks.unlock).not.toHaveBeenCalled();
  });

  it('requires recovery when bootstrap or split authority is unavailable', async () => {
    mocks.bootstrapGet.mockResolvedValueOnce(
      enrollmentRequiredBootstrapMetadata(),
    );
    const unavailable = renderSubject(lockedSnapshot);
    await waitFor(() => {
      expect(unavailable.result.current.requiresRecovery).toBe(true);
    });
    unavailable.unmount();

    mocks.bootstrapGet.mockResolvedValue(
      availableBootstrap({ deviceEnvelope: undefined }),
    );
    mocks.readVaultLocalShare.mockResolvedValue(undefined);
    const missingShare = renderSubject(lockedSnapshot, 'account-2');
    await waitFor(() => {
      expect(missingShare.result.current.error).toBe(
        'vaultUnlock.errors.failed',
      );
    });
    expect(mocks.unlock).not.toHaveBeenCalled();
  });

  it('starts a fresh bootstrap after an account switch', async () => {
    const staleBootstrap = createDeferred<AvailableVaultBootstrapMetadata>();
    mocks.bootstrapGet.mockReturnValueOnce(staleBootstrap.promise);
    const { rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(lockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );

    await waitFor(() => {
      expect(mocks.bootstrapGet).toHaveBeenCalledOnce();
    });
    rerender({ accountId: 'account-2' });
    await act(async () => {
      staleBootstrap.resolve(availableBootstrap());
      await staleBootstrap.promise;
    });

    await waitFor(() => {
      expect(mocks.bootstrapGet).toHaveBeenCalledTimes(2);
    });
    expect(mocks.unlockWithVaultKeys).toHaveBeenCalledOnce();
    expect(mocks.unlockWithVaultKeys).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ accountId: 'account-2' }),
      expect.anything(),
    );
  });

  it('recovers with a code and keeps a retryable error on failure', async () => {
    const { result } = renderSubject();
    act(() => {
      result.current.handleRecoveryCodeChange('BF2:code');
    });
    act(() => {
      result.current.handleRecovery();
    });

    await waitFor(() => {
      expect(mocks.recoverWithCode).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(result.current.recoveryCode).toBe('');
    });

    mocks.recoverWithCode.mockRejectedValueOnce(new Error('invalid'));
    act(() => {
      result.current.handleRecoveryCodeChange('BF2:bad');
    });
    act(() => {
      result.current.handleRecovery();
    });
    await waitFor(() => {
      expect(result.current.error).toBe('vaultUnlock.errors.recoveryFailed');
    });
  });

  it('discards a recovery completion from a previous account context', async () => {
    const recovery = createDeferred<undefined>();
    mocks.recoverWithCode.mockReturnValueOnce(recovery.promise);
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );
    act(() => {
      result.current.handleRecoveryCodeChange('BF2:code');
    });
    act(() => {
      result.current.handleRecovery();
    });
    await waitFor(() => {
      expect(mocks.recoverWithCode).toHaveBeenCalledOnce();
    });

    rerender({ accountId: 'account-2' });
    await act(async () => {
      recovery.resolve(undefined);
      await recovery.promise;
    });

    await waitFor(() => {
      expect(result.current.isUnlocking).toBe(false);
    });
    expect(result.current.error).toBeUndefined();
    expect(result.current.recoveryCode).toBe('');
  });

  it('cancels recovery through the operation guard after an account switch', async () => {
    const operation = createDeferred<undefined>();
    mocks.recoverWithCode.mockImplementationOnce(
      async (
        _accountId: string,
        _workspaceId: string,
        _bootstrap: EnrollmentBootstrap,
        _recoveryCode: string,
        assertCurrent: () => void,
      ) => {
        await operation.promise;
        assertCurrent();
      },
    );
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );
    act(() => {
      result.current.handleRecoveryCodeChange('BF2:code');
    });
    act(() => {
      result.current.handleRecovery();
    });
    await waitFor(() => {
      expect(mocks.recoverWithCode).toHaveBeenCalledOnce();
    });

    rerender({ accountId: 'account-2' });
    await act(async () => {
      operation.resolve(undefined);
      await operation.promise;
    });

    await waitFor(() => {
      expect(result.current.isUnlocking).toBe(false);
    });
    expect(result.current.error).toBeUndefined();
  });

  it('creates, renders, copies, downloads and confirms initial recovery setup', async () => {
    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    const clipboardWrite = vi
      .fn<Clipboard['writeText']>()
      .mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText: clipboardWrite } });
    const createObjectUrl = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:recovery');
    const revokeObjectUrl = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => undefined);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const { result } = renderSubject();

    act(() => {
      result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(result.current.recoverySetupCode).toBe('BF2:recovery');
    });
    await waitFor(() => {
      expect(result.current.recoverySetupQrSvg).toBe('<svg>recovery</svg>');
    });
    act(() => {
      result.current.handleCopyRecoveryCode();
    });
    expect(clipboardWrite).toHaveBeenCalledWith('BF2:recovery');
    act(() => {
      result.current.handleDownloadRecoveryCode();
    });
    expect(createObjectUrl).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(click.mock.instances[0]).toHaveProperty(
      'download',
      productIdentity.recoveryCodeFilename,
    );
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:recovery');

    act(() => {
      result.current.handleConfirmInitialSetup();
    });
    await waitFor(() => {
      expect(mocks.enrollVmk).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(result.current.recoverySetupCode).toBeUndefined();
    });
  });

  it('clears pending recovery secrets when the account context changes', async () => {
    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    const vmk = new Uint8Array([1, 2]);
    const recoverySeed = new Uint8Array([3, 4]);
    mocks.createRecoveryBackup.mockResolvedValue({
      code: 'BF2:pending',
      vmk,
      recoverySeed,
    });
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );
    act(() => {
      result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(result.current.recoverySetupCode).toBe('BF2:pending');
    });

    rerender({ accountId: 'account-2' });
    expect([...vmk]).toEqual([0, 0]);
    expect([...recoverySeed]).toEqual([0, 0]);
  });

  it('zeroes setup material created after its account context was cancelled', async () => {
    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    const created = {
      code: 'BF2:stale',
      vmk: new Uint8Array([1, 2]),
      recoverySeed: new Uint8Array([3, 4]),
    };
    const backup = createDeferred<typeof created>();
    mocks.createRecoveryBackup.mockReturnValueOnce(backup.promise);
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );
    act(() => {
      result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(mocks.createRecoveryBackup).toHaveBeenCalledOnce();
    });

    rerender({ accountId: 'account-2' });
    await act(async () => {
      backup.resolve(created);
      await backup.promise;
    });

    await waitFor(() => {
      expect(created.vmk.every((value) => value === 0)).toBe(true);
    });
    expect(created.recoverySeed.every((value) => value === 0)).toBe(true);
    expect(result.current.recoverySetupCode).toBeUndefined();
    expect(result.current.error).toBeUndefined();
  });

  it('cancels setup before creating key material when bootstrap becomes stale', async () => {
    const bootstrap = createDeferred<EmptyVaultBootstrapMetadata>();
    mocks.bootstrapGet.mockReturnValueOnce(bootstrap.promise);
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );
    act(() => {
      result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(mocks.bootstrapGet).toHaveBeenCalledOnce();
    });

    rerender({ accountId: 'account-2' });
    await act(async () => {
      bootstrap.resolve(emptyBootstrapMetadata());
      await bootstrap.promise;
    });

    await waitFor(() => {
      expect(result.current.error).toBeUndefined();
    });
    expect(mocks.createRecoveryBackup).not.toHaveBeenCalled();
  });

  it('cancels setup enrollment through its operation guard', async () => {
    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    const enrollment = createDeferred<undefined>();
    mocks.enrollVmk.mockImplementationOnce(
      async (
        _accountId: string,
        _workspaceId: string,
        _bootstrap: EnrollmentBootstrap,
        _vmk: Uint8Array,
        assertCurrent: () => void,
      ) => {
        await enrollment.promise;
        assertCurrent();
      },
    );
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );
    act(() => {
      result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(result.current.recoverySetupCode).toBe('BF2:recovery');
    });
    act(() => {
      result.current.handleConfirmInitialSetup();
    });
    await waitFor(() => {
      expect(mocks.enrollVmk).toHaveBeenCalledOnce();
    });

    rerender({ accountId: 'account-2' });
    await act(async () => {
      enrollment.resolve(undefined);
      await enrollment.promise;
    });

    await waitFor(() => {
      expect(result.current.isUnlocking).toBe(false);
    });
    expect(result.current.error).toBeUndefined();
  });

  it('reports initial setup and enrollment failures without discarding a retryable backup', async () => {
    const existing = renderSubject();
    act(() => {
      existing.result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(existing.result.current.error).toBe(
        'vaultUnlock.errors.setupFailed',
      );
    });
    existing.unmount();

    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    mocks.enrollVmk.mockRejectedValueOnce(new Error('network'));
    const enrollment = renderSubject(unlockedSnapshot, 'account-2');
    act(() => {
      enrollment.result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(enrollment.result.current.recoverySetupCode).toBe('BF2:recovery');
    });
    act(() => {
      enrollment.result.current.handleConfirmInitialSetup();
    });
    await waitFor(() => {
      expect(enrollment.result.current.error).toBe(
        'vaultUnlock.errors.setupFailed',
      );
    });
    expect(enrollment.result.current.recoverySetupCode).toBe('BF2:recovery');
  });

  it('handles unavailable recovery-code actions and QR rendering failure', async () => {
    const empty = renderSubject();
    act(() => {
      empty.result.current.handleCopyRecoveryCode();
    });
    act(() => {
      empty.result.current.handleDownloadRecoveryCode();
    });

    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    mocks.recoveryQrRender.mockRejectedValueOnce(new Error('qr'));
    const setup = renderSubject(unlockedSnapshot, 'account-2');
    act(() => {
      setup.result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(setup.result.current.recoverySetupCode).toBe('BF2:recovery');
    });
    await waitFor(() => {
      expect(mocks.recoveryQrRender).toHaveBeenCalledWith('BF2:recovery');
    });
    expect(setup.result.current.recoverySetupQrSvg).toBeUndefined();
  });

  it('discards a recovery QR rendered after an account switch', async () => {
    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    const qr = createDeferred<string>();
    mocks.recoveryQrRender.mockReturnValueOnce(qr.promise);
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );

    act(() => {
      result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(mocks.recoveryQrRender).toHaveBeenCalledWith('BF2:recovery');
    });
    rerender({ accountId: 'account-2' });
    await act(async () => {
      qr.resolve('<svg>stale</svg>');
      await qr.promise;
    });

    expect(result.current.recoverySetupQrSvg).toBeUndefined();
  });

  it('completes trusted-device enrollment and zeroes the transferred VMK', async () => {
    mocks.listDevices.mockResolvedValue([
      activeVaultDevice({
        signingPublicKey: JSON.stringify({ kty: 'EC', crv: 'P-256' }),
      }),
    ]);
    const transferredVmk = new Uint8Array([8, 8, 8]);
    mocks.restoreSignedTrustedApproval.mockResolvedValue(transferredVmk);
    const { result } = renderSubject();

    act(() => {
      result.current.handleStartTrustedDeviceEnrollment();
    });
    await waitFor(() => {
      expect(result.current.trustedDeviceFlow).toBe('show-request');
    });
    expect(result.current.trustedDeviceRequestQrSvg).toBe('<svg>trusted</svg>');
    act(() => {
      result.current.handleStartTrustedDeviceResponseScan();
    });
    expect(result.current.trustedDeviceFlow).toBe('scan-response');
    act(() => {
      result.current.handleTrustedDeviceResponseScan('signed-response');
    });
    await waitFor(() => {
      expect(result.current.trustedDeviceFlow).toBe('idle');
    });
    expect(mocks.parseSignedTrustedQr).toHaveBeenCalledWith('signed-response');
    expect(mocks.enrollVmk).toHaveBeenCalledWith(
      'account-1',
      'workspace-1',
      expect.anything(),
      transferredVmk,
      expect.any(Function),
      expect.objectContaining({ purpose: 'trusted' }),
      expect.any(Function),
    );
    expect([...transferredVmk]).toEqual([0, 0, 0]);
  });

  it('surfaces trusted-device errors and supports explicit cancellation', async () => {
    const { result } = renderSubject();
    act(() => {
      result.current.handleStartTrustedDeviceEnrollment();
    });
    await waitFor(() => {
      expect(result.current.trustedDeviceError).toBe(
        'vaultUnlock.trustedDeviceError',
      );
    });
    act(() => {
      result.current.handleTrustedDeviceError();
    });
    expect(result.current.trustedDeviceError).toBe(
      'vaultUnlock.trustedDeviceError',
    );
    act(() => {
      result.current.handleCancelTrustedDeviceEnrollment();
    });
    expect(result.current.trustedDeviceFlow).toBe('idle');
    expect(result.current.trustedDeviceError).toBeUndefined();
  });

  it('rejects trusted enrollment when vault authority is unavailable', async () => {
    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    const { result } = renderSubject();

    act(() => {
      result.current.handleStartTrustedDeviceEnrollment();
    });

    await waitFor(() => {
      expect(result.current.trustedDeviceError).toBe(
        'vaultUnlock.trustedDeviceError',
      );
    });
    expect(mocks.listDevices).not.toHaveBeenCalled();
  });

  it('discards trusted-device discovery completed after an account switch', async () => {
    const devices =
      createDeferred<Awaited<ReturnType<typeof vaultDevices.list>>>();
    mocks.listDevices.mockReturnValueOnce(devices.promise);
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );
    act(() => {
      result.current.handleStartTrustedDeviceEnrollment();
    });
    await waitFor(() => {
      expect(mocks.listDevices).toHaveBeenCalledOnce();
    });

    rerender({ accountId: 'account-2' });
    await act(async () => {
      devices.resolve([]);
      await devices.promise;
    });

    await waitFor(() => {
      expect(result.current.trustedDeviceFlow).toBe('idle');
    });
    expect(result.current.trustedDeviceError).toBeUndefined();
  });

  it('discards a trusted-device QR rendered after an account switch', async () => {
    mocks.listDevices.mockResolvedValue([
      activeVaultDevice({
        signingPublicKey: JSON.stringify({ kty: 'EC', crv: 'P-256' }),
      }),
    ]);
    const qr = createDeferred<string>();
    mocks.renderSignedTrustedQr.mockReturnValueOnce(qr.promise);
    const { result, rerender } = renderHook(
      ({ accountId }: { readonly accountId: string }) =>
        useVaultUnlock(unlockedSnapshot, accountId, 'workspace-1'),
      { initialProps: { accountId: 'account-1' } },
    );
    act(() => {
      result.current.handleStartTrustedDeviceEnrollment();
    });
    await waitFor(() => {
      expect(mocks.renderSignedTrustedQr).toHaveBeenCalledOnce();
    });

    rerender({ accountId: 'account-2' });
    await act(async () => {
      qr.resolve('<svg>stale</svg>');
      await qr.promise;
    });

    await waitFor(() => {
      expect(result.current.trustedDeviceFlow).toBe('idle');
    });
    expect(result.current.trustedDeviceRequestQrSvg).toBeUndefined();
    expect(result.current.trustedDeviceError).toBeUndefined();
  });

  it('surfaces a trusted approval restoration failure without enrolling', async () => {
    mocks.listDevices.mockResolvedValue([
      activeVaultDevice({
        signingPublicKey: JSON.stringify({ kty: 'EC', crv: 'P-256' }),
      }),
    ]);
    mocks.restoreSignedTrustedApproval.mockRejectedValueOnce(
      new Error('invalid approval'),
    );
    const { result } = renderSubject();
    act(() => {
      result.current.handleStartTrustedDeviceEnrollment();
    });
    await waitFor(() => {
      expect(result.current.trustedDeviceFlow).toBe('show-request');
    });

    act(() => {
      result.current.handleTrustedDeviceResponseScan('signed-response');
    });

    await waitFor(() => {
      expect(result.current.trustedDeviceError).toBe(
        'vaultUnlock.trustedDeviceError',
      );
    });
    expect(mocks.enrollVmk).not.toHaveBeenCalled();
  });

  it('ignores guarded actions before their required state exists', () => {
    const { result } = renderSubject();

    act(() => {
      result.current.handleRecovery();
    });
    act(() => {
      result.current.handleConfirmInitialSetup();
    });
    act(() => {
      result.current.handleStartTrustedDeviceResponseScan();
    });
    act(() => {
      result.current.handleTrustedDeviceResponseScan('response');
    });

    expect(mocks.recoverWithCode).not.toHaveBeenCalled();
    expect(mocks.enrollVmk).not.toHaveBeenCalled();
    expect(mocks.parseSignedTrustedQr).not.toHaveBeenCalled();
    expect(result.current.trustedDeviceFlow).toBe('idle');
  });

  it('rejects an invalid trusted signing key and a malformed approval response', async () => {
    mocks.listDevices.mockResolvedValue([
      activeVaultDevice({ signingPublicKey: '{}' }),
    ]);
    mocks.trustedPublicKeyIsValid.mockReturnValueOnce(false);
    const invalidKey = renderSubject();
    act(() => {
      invalidKey.result.current.handleStartTrustedDeviceEnrollment();
    });
    await waitFor(() => {
      expect(invalidKey.result.current.trustedDeviceError).toBe(
        'vaultUnlock.trustedDeviceError',
      );
    });
    invalidKey.unmount();

    mocks.trustedPublicKeyIsValid.mockReturnValue(true);
    const invalidResponse = renderSubject(unlockedSnapshot, 'account-2');
    act(() => {
      invalidResponse.result.current.handleStartTrustedDeviceEnrollment();
    });
    await waitFor(() => {
      expect(invalidResponse.result.current.trustedDeviceFlow).toBe(
        'show-request',
      );
    });
    mocks.parseSignedTrustedQr.mockImplementationOnce(() => {
      throw new Error('malformed');
    });
    act(() => {
      invalidResponse.result.current.handleTrustedDeviceResponseScan('bad');
    });
    await waitFor(() => {
      expect(invalidResponse.result.current.trustedDeviceError).toBe(
        'vaultUnlock.trustedDeviceError',
      );
    });
  });

  it('cancels sensitive pending state when persistence locks', async () => {
    mocks.bootstrapGet.mockResolvedValue(emptyBootstrapMetadata());
    const vmk = new Uint8Array([1, 2]);
    const recoverySeed = new Uint8Array([3, 4]);
    mocks.createRecoveryBackup.mockResolvedValue({
      code: 'BF2:pending',
      vmk,
      recoverySeed,
    });
    const { result } = renderSubject();
    act(() => {
      result.current.handleStartInitialSetup();
    });
    await waitFor(() => {
      expect(result.current.recoverySetupCode).toBe('BF2:pending');
    });
    mocks.getPersistenceSnapshot.mockReturnValue({
      ...lockedSnapshot,
      status: 'error',
      error: 'locked',
    });

    act(() => {
      for (const listener of mocks.subscribers) {
        listener();
      }
    });

    expect(result.current.recoverySetupCode).toBeUndefined();
    expect([...vmk]).toEqual([0, 0]);
    expect([...recoverySeed]).toEqual([0, 0]);
  });

  it('ignores unrelated persistence notifications and maps snapshot errors', () => {
    const { result } = renderSubject({
      ...unlockedSnapshot,
      error: 'persistence failure',
    });
    act(() => {
      for (const listener of mocks.subscribers) {
        listener();
      }
    });
    expect(result.current.error).toBe('vaultUnlock.errors.failed');
  });
});
