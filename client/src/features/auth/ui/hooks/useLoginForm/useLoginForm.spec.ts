import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthResponse } from '#features/auth/model/types/auth-response';
import type { LoginRequestBody } from '#features/auth/model/types/login-request-body';
import { useLoginForm } from '#features/auth/ui/hooks/useLoginForm';

// ─── Mock Setup ──────────────────────────────────────────────────

const mockNavigate = vi.fn<(path: string) => void>();
const mockMutateAsync =
  vi.fn<(body: LoginRequestBody) => Promise<AuthResponse>>();
const mockReset = vi.fn<() => void>();
const mockSetLoginSubmitting = vi.fn<(isSubmitting: boolean) => void>();
const mockIsLoading = vi.fn<() => boolean>(() => false);
const mockError = vi.fn<() => string | undefined>(() => undefined);
const AUTH_RESPONSE: AuthResponse = {
  accessToken: 'token',
  user: {
    id: 'user-1',
    email: 'user@example.com',
    role: 'Member',
    workspaceId: 'workspace-1',
  },
};

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('#features/auth/api/useLoginMutation', () => ({
  useLoginMutation: () => ({
    isLoading: mockIsLoading(),
    error: mockError(),
    mutateAsync: mockMutateAsync,
    reset: mockReset,
  }),
}));

vi.mock('#features/auth/store/useAuthStore', () => ({
  useAuthStore: <T>(
    selector: (state: {
      readonly setLoginSubmitting: typeof mockSetLoginSubmitting;
    }) => T,
  ): T => selector({ setLoginSubmitting: mockSetLoginSubmitting }),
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

// ─── Tests ───────────────────────────────────────────────────────

describe('useLoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsLoading.mockReturnValue(false);
    mockError.mockReturnValue(undefined);
  });

  it('returns initial empty form values', () => {
    const { result } = renderHook(() => useLoginForm());

    expect(result.current.values).toEqual({ email: '', password: '' });
    expect(result.current.errors).toEqual({});
    expect(result.current.serverError).toBeUndefined();
    expect(result.current.isSubmitting).toBe(false);
  });

  it('updates email on handleEmailChange', () => {
    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('user@test.com'));
    });

    expect(result.current.values.email).toBe('user@test.com');
  });

  it('updates password on handlePasswordChange', () => {
    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handlePasswordChange(buildChangeEvent('secret123'));
    });

    expect(result.current.values.password).toBe('secret123');
  });

  it('clears field error when typing in that field', () => {
    const { result } = renderHook(() => useLoginForm());

    // Force an error
    act(() => {
      result.current.handleSubmit(buildSubmitEvent());
    });
    expect(result.current.errors.email).toBe('auth.validation.emailRequired');

    // Clear it by typing
    act(() => {
      result.current.handleEmailChange(buildChangeEvent('a'));
    });
    expect(result.current.errors.email).toBeUndefined();
  });

  it('sets validation errors on submit with empty form', () => {
    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleSubmit(buildSubmitEvent());
    });

    expect(result.current.errors.email).toBe('auth.validation.emailRequired');
    expect(result.current.errors.password).toBe(
      'auth.validation.passwordRequired',
    );
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('does not call mutateAsync when validation fails', () => {
    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('bad'));
      result.current.handlePasswordChange(buildChangeEvent('short'));
    });

    act(() => {
      result.current.handleSubmit(buildSubmitEvent());
    });

    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('calls mutateAsync with canonicalized email on valid submit', async () => {
    mockMutateAsync.mockResolvedValue(AUTH_RESPONSE);

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(
        buildChangeEvent('  Test@Example.COM  '),
      );
      result.current.handlePasswordChange(buildChangeEvent('password123'));
    });

    await act(async () => {
      result.current.handleSubmit(buildSubmitEvent());
      await Promise.resolve();
    });

    expect(mockMutateAsync).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
  });

  it('updates the shared submitting state around a login request', async () => {
    mockMutateAsync.mockResolvedValue(AUTH_RESPONSE);

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('user@example.com'));
      result.current.handlePasswordChange(buildChangeEvent('password123'));
    });

    act(() => {
      result.current.handleSubmit(buildSubmitEvent());
    });

    expect(mockSetLoginSubmitting).toHaveBeenNthCalledWith(1, true);
    await waitFor(() => {
      expect(mockSetLoginSubmitting).toHaveBeenNthCalledWith(2, false);
    });
  });

  it('navigates to /dashboard on successful login', async () => {
    mockMutateAsync.mockResolvedValue(AUTH_RESPONSE);

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('test@example.com'));
      result.current.handlePasswordChange(buildChangeEvent('password123'));
    });

    await act(async () => {
      result.current.handleSubmit(buildSubmitEvent());
      await Promise.resolve();
    });

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  it('does not navigate on failed login', async () => {
    mockMutateAsync.mockRejectedValue(new Error('Unauthorized'));

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('test@example.com'));
      result.current.handlePasswordChange(buildChangeEvent('password123'));
    });

    await act(async () => {
      result.current.handleSubmit(buildSubmitEvent());
      await Promise.resolve();
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('prevents default form submission', () => {
    const event = buildSubmitEvent();

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleSubmit(event);
    });

    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('guards against double submit when isLoading', () => {
    mockIsLoading.mockReturnValue(true);

    const { result } = renderHook(() => useLoginForm());

    act(() => {
      result.current.handleEmailChange(buildChangeEvent('test@example.com'));
      result.current.handlePasswordChange(buildChangeEvent('password123'));
    });

    act(() => {
      result.current.handleSubmit(buildSubmitEvent());
    });

    expect(mockMutateAsync).not.toHaveBeenCalled();
  });
});
