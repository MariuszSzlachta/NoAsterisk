import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthResponse } from '#features/auth/model/types/auth-response';
import { useLoginForm } from '#features/auth/ui/hooks/useLoginForm/useLoginForm';
import type { JsonObject } from '#shared/types/json-value';

type JsonAuthResponse = AuthResponse &
  JsonObject & { readonly user: AuthResponse['user'] & JsonObject };

// ─── Mock Setup ──────────────────────────────────────────────────

const mockNavigate = vi.fn<() => void>();
const mockPost = vi.fn<typeof import('#shared/api').apiClient.post>();
const mockSetAccessToken =
  vi.fn<typeof import('#shared/api/auth-tokens').authTokens.setAccessToken>();

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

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

// ─── Helpers ─────────────────────────────────────────────────────

const buildChangeEvent = (
  value: string,
): { readonly target: { readonly value: string } } => ({
  target: { value },
});

const buildSubmitEvent = (): { readonly preventDefault: () => void } => ({
  preventDefault: vi.fn<() => void>(),
});

const buildAuthResponse = (): JsonAuthResponse => ({
  accessToken: 'jwt-token-123',
  user: {
    id: 'u-1',
    email: 'user@budget.pl',
    role: 'Member',
    workspaceId: 'ws-1',
  },
});

// ─── Tests ───────────────────────────────────────────────────────

describe('Login flow — integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('flow: type credentials → submit → token stored → navigate', async () => {
    mockPost.mockResolvedValue(buildAuthResponse());

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('user@budget.pl'));
    });
    expect(result.current.values.email).toBe('user@budget.pl');

    act(() => {
      result.current.handlePasswordChange(buildChangeEvent('securepass123'));
    });
    expect(result.current.values.password).toBe('securepass123');

    await act(async () => {
      result.current.handleSubmit(buildSubmitEvent());
      await Promise.resolve();
    });

    expect(mockPost).toHaveBeenCalledWith(
      '/auth/login',
      { email: 'user@budget.pl', password: 'securepass123' },
      { skipAuth: true },
    );
    expect(mockSetAccessToken).toHaveBeenCalledWith('jwt-token-123');
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    expect(result.current.errors).toEqual({});
    expect(result.current.serverError).toBeUndefined();
  });

  it('flow: type invalid email → submit → shows validation error → no API call', () => {
    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('not-an-email'));
      result.current.handlePasswordChange(buildChangeEvent('password123'));
    });

    act(() => {
      result.current.handleSubmit(buildSubmitEvent());
    });

    expect(result.current.errors.email).toBe('auth.validation.emailInvalid');
    expect(mockPost).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('flow: submit → 401 → shows server error → fix and resubmit', async () => {
    const { ApiError } = await import('#shared/api');
    mockPost.mockRejectedValueOnce(new ApiError('Unauthorized', 401));
    mockPost.mockResolvedValueOnce(buildAuthResponse());

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('user@budget.pl'));
      result.current.handlePasswordChange(buildChangeEvent('wrongpass1'));
    });

    await act(async () => {
      result.current.handleSubmit(buildSubmitEvent());
      await Promise.resolve();
    });

    expect(result.current.serverError).toBe('auth.login.invalidCredentials');
    expect(mockNavigate).not.toHaveBeenCalled();

    act(() => {
      result.current.handlePasswordChange(buildChangeEvent('correctpass'));
    });

    await act(async () => {
      result.current.handleSubmit(buildSubmitEvent());
      await Promise.resolve();
    });

    expect(mockSetAccessToken).toHaveBeenCalledWith('jwt-token-123');
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('flow: type email → see error → clear error by typing', () => {
    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleSubmit(buildSubmitEvent());
    });
    expect(result.current.errors.email).toBe('auth.validation.emailRequired');

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('a'));
    });
    expect(result.current.errors.email).toBeUndefined();
  });

  it('canonicalizes email before sending to API', async () => {
    mockPost.mockResolvedValue(buildAuthResponse());

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('  User@Budget.PL  '));
      result.current.handlePasswordChange(buildChangeEvent('securepass123'));
    });

    await act(async () => {
      result.current.handleSubmit(buildSubmitEvent());
      await Promise.resolve();
    });

    expect(mockPost).toHaveBeenCalledTimes(1);
    expect(mockPost).toHaveBeenCalledWith(
      '/auth/login',
      expect.objectContaining({ email: 'user@budget.pl' }),
      { skipAuth: true },
    );
  });

  it('clears form values after successful login', async () => {
    mockPost.mockResolvedValue(buildAuthResponse());

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('user@budget.pl'));
      result.current.handlePasswordChange(buildChangeEvent('securepass123'));
    });

    await act(async () => {
      result.current.handleSubmit(buildSubmitEvent());
      await Promise.resolve();
    });

    expect(result.current.values.email).toBe('');
    expect(result.current.values.password).toBe('');
  });
});
