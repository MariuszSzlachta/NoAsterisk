import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useLoginMutation } from '#features/auth/api/useLoginMutation/useLoginMutation';
import type { AuthResponse } from '#features/auth/model/types/auth-response';
import { useRegisterMutation } from '#features/auth/ui/hooks/useRegisterMutation/useRegisterMutation';
import type { JsonObject } from '#shared/types/json-value';

type JsonAuthResponse = AuthResponse &
  JsonObject & { readonly user: AuthResponse['user'] & JsonObject };

// ─── Mock Setup ──────────────────────────────────────────────────

const mockPost = vi.fn<typeof import('#shared/api').apiClient.post>();
const mockSetAccessToken =
  vi.fn<typeof import('#shared/api/auth-tokens').authTokens.setAccessToken>();

vi.mock('#shared/api', () => ({
  apiClient: {
    post: (
      ...args: Parameters<typeof import('#shared/api').apiClient.post>
    ): ReturnType<typeof import('#shared/api').apiClient.post> =>
      mockPost(...args),
  },
  ApiError: class ApiError extends Error {
    readonly status: number;
    readonly body: import('#shared/api').ApiError['body'];
    constructor(
      message: string,
      status: number,
      body?: import('#shared/api').ApiError['body'],
    ) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
      this.body = body;
    }
  },
}));

vi.mock('#shared/api/auth-tokens', () => ({
  authTokens: {
    setAccessToken: (
      ...args: Parameters<
        typeof import('#shared/api/auth-tokens').authTokens.setAccessToken
      >
    ): ReturnType<
      typeof import('#shared/api/auth-tokens').authTokens.setAccessToken
    > => {
      mockSetAccessToken(...args);
    },
  },
}));

// ─── Test Builders ───────────────────────────────────────────────

const buildAuthResponse = (): JsonAuthResponse =>
  ({
    accessToken: 'test-access-token',
    user: {
      id: 'u-1',
      email: 'test@example.com',
      role: 'Member',
      workspaceId: 'ws-1',
    },
  }) satisfies AuthResponse;

// ─── Tests ───────────────────────────────────────────────────────

describe('useLoginMutation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls POST /auth/login with credentials and skipAuth', async () => {
    mockPost.mockResolvedValue(buildAuthResponse());

    const { result } = renderHook(() => useLoginMutation());

    await act(async () => {
      await result.current.mutateAsync({
        email: 'test@example.com',
        password: 'pass123',
      });
    });

    expect(mockPost).toHaveBeenCalledWith(
      '/auth/login',
      { email: 'test@example.com', password: 'pass123' },
      { skipAuth: true },
    );
  });

  it('sets access token on successful login', async () => {
    mockPost.mockResolvedValue(buildAuthResponse());

    const { result } = renderHook(() => useLoginMutation());

    await act(async () => {
      await result.current.mutateAsync({
        email: 'test@example.com',
        password: 'pass123',
      });
    });

    expect(mockSetAccessToken).toHaveBeenCalledWith('test-access-token');
  });

  it('returns auth response on success', async () => {
    const response = buildAuthResponse();
    mockPost.mockResolvedValue(response);

    const { result } = renderHook(() => useLoginMutation());

    const responsePromise = result.current.mutateAsync({
      email: 'a@b.com',
      password: 'pwd12345',
    });
    await act(async () => {
      await responsePromise;
    });
    const returnedResponse = await responsePromise;

    expect(returnedResponse).toEqual(response);
  });

  it('sets isLoading to true during request', async () => {
    vi.useFakeTimers();
    mockPost.mockImplementation(async () => {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 1);
      });
      return buildAuthResponse();
    });

    const { result } = renderHook(() => useLoginMutation());

    act(() => {
      void result.current.mutateAsync({
        email: 'a@b.com',
        password: 'pass1234',
      });
    });

    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    expect(result.current.isLoading).toBe(false);
    vi.useRealTimers();
  });

  it('sets invalidCredentials error on 401', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValue(new ApiError('Unauthorized', 401));

    const { result } = renderHook(() => useLoginMutation());

    await act(async () => {
      await result.current
        .mutateAsync({ email: 'a@b.com', password: 'wrong' })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.login.invalidCredentials');
    expect(result.current.isLoading).toBe(false);
  });

  it('sets generic error on non-401 errors', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValue(new ApiError('Server Error', 500));

    const { result } = renderHook(() => useLoginMutation());

    await act(async () => {
      await result.current
        .mutateAsync({ email: 'a@b.com', password: 'pass1234' })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.login.genericError');
  });

  it('sets generic error on network errors', async () => {
    mockPost.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useLoginMutation());

    await act(async () => {
      await result.current
        .mutateAsync({ email: 'a@b.com', password: 'pass1234' })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.login.genericError');
  });

  it('rejects malformed response (missing accessToken)', async () => {
    mockPost.mockResolvedValue({ user: { id: 'u-1' } });

    const { result } = renderHook(() => useLoginMutation());

    await act(async () => {
      await result.current
        .mutateAsync({ email: 'a@b.com', password: 'pass1234' })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.login.genericError');
    expect(mockSetAccessToken).not.toHaveBeenCalled();
  });

  it('resets state on reset call', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValue(new ApiError('Unauthorized', 401));

    const { result } = renderHook(() => useLoginMutation());

    await act(async () => {
      await result.current
        .mutateAsync({ email: 'a@b.com', password: 'x' })
        .catch(() => {});
    });

    expect(result.current.error).toBeDefined();

    act(() => {
      result.current.reset();
    });

    expect(result.current.error).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });
});

describe('useRegisterMutation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls POST /auth/register with body and skipAuth', async () => {
    mockPost.mockResolvedValue(buildAuthResponse());

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current.mutateAsync({
        email: 'new@user.com',
        password: 'password123',
        privacyPolicyVersion: 'privacy-alpha-1',
        termsVersion: 'terms-alpha-1',
      });
    });

    expect(mockPost).toHaveBeenCalledWith(
      '/auth/register',
      {
        email: 'new@user.com',
        password: 'password123',
        privacyPolicyVersion: 'privacy-alpha-1',
        termsVersion: 'terms-alpha-1',
      },
      { skipAuth: true },
    );
  });

  it('sends inviteCode when provided', async () => {
    mockPost.mockResolvedValue(buildAuthResponse());

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current.mutateAsync({
        email: 'new@user.com',
        password: 'password123',
        privacyPolicyVersion: 'privacy-alpha-1',
        termsVersion: 'terms-alpha-1',
        inviteCode: 'ABC123',
      });
    });

    expect(mockPost).toHaveBeenCalledWith(
      '/auth/register',
      {
        email: 'new@user.com',
        password: 'password123',
        privacyPolicyVersion: 'privacy-alpha-1',
        termsVersion: 'terms-alpha-1',
        inviteCode: 'ABC123',
      },
      { skipAuth: true },
    );
  });

  it('sets access token on successful registration', async () => {
    mockPost.mockResolvedValue(buildAuthResponse());

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current.mutateAsync({
        email: 'new@user.com',
        password: 'password123',
        privacyPolicyVersion: 'privacy-alpha-1',
        termsVersion: 'terms-alpha-1',
      });
    });

    expect(mockSetAccessToken).toHaveBeenCalledWith('test-access-token');
  });

  it('sets emailConflict error on 400 with "Registration failed" message', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValue(
      new ApiError('Bad Request', 400, {
        statusCode: 400,
        message: 'Registration failed',
      }),
    );

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current
        .mutateAsync({
          email: 'existing@user.com',
          password: 'pass1234',
          privacyPolicyVersion: 'privacy-alpha-1',
          termsVersion: 'terms-alpha-1',
        })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.register.emailConflict');
    expect(result.current.isLoading).toBe(false);
  });

  it('sets invalidInviteCode error on 400 with invite code message', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValue(
      new ApiError('Bad Request', 400, {
        statusCode: 400,
        message: 'Invalid invite code',
      }),
    );

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current
        .mutateAsync({
          email: 'new@user.com',
          password: 'pass1234',
          privacyPolicyVersion: 'privacy-alpha-1',
          termsVersion: 'terms-alpha-1',
          inviteCode: 'BAD',
        })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.register.invalidInviteCode');
  });

  it('sets validationFailed error on 400 with "Validation failed" message', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValue(
      new ApiError('Bad Request', 400, {
        statusCode: 400,
        message: 'Validation failed',
        fields: ['password'],
      }),
    );

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current
        .mutateAsync({
          email: 'new@user.com',
          password: 'weak',
          privacyPolicyVersion: 'privacy-alpha-1',
          termsVersion: 'terms-alpha-1',
        })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.register.validationFailed');
  });

  it('sets generic error on non-400 errors', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValue(new ApiError('Server Error', 500));

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current
        .mutateAsync({
          email: 'new@user.com',
          password: 'pass1234',
          privacyPolicyVersion: 'privacy-alpha-1',
          termsVersion: 'terms-alpha-1',
        })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.register.genericError');
  });

  it('sets generic error on network errors', async () => {
    mockPost.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current
        .mutateAsync({
          email: 'new@user.com',
          password: 'pass1234',
          privacyPolicyVersion: 'privacy-alpha-1',
          termsVersion: 'terms-alpha-1',
        })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.register.genericError');
  });

  it('rejects malformed response (missing user)', async () => {
    mockPost.mockResolvedValue({ accessToken: 'tok' });

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current
        .mutateAsync({
          email: 'a@b.com',
          password: 'pass1234',
          privacyPolicyVersion: 'privacy-alpha-1',
          termsVersion: 'terms-alpha-1',
        })
        .catch(() => {});
    });

    expect(result.current.error).toBe('auth.register.genericError');
    expect(mockSetAccessToken).not.toHaveBeenCalled();
  });

  it('resets state on reset call', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValue(
      new ApiError('Bad Request', 400, {
        statusCode: 400,
        message: 'Registration failed',
      }),
    );

    const { result } = renderHook(() => useRegisterMutation());

    await act(async () => {
      await result.current
        .mutateAsync({
          email: 'a@b.com',
          password: 'x',
          privacyPolicyVersion: 'privacy-alpha-1',
          termsVersion: 'terms-alpha-1',
        })
        .catch(() => {});
    });

    expect(result.current.error).toBeDefined();

    act(() => {
      result.current.reset();
    });

    expect(result.current.error).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
  });
});
