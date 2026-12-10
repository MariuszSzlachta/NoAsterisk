import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LoginForm } from '#features/auth/ui/LoginForm';

// ─── Mock Setup ──────────────────────────────────────────────────

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Readonly<{ min?: string | number }>) => {
      if (params?.['min']) {
        return `${key} (min: ${String(params['min'])})`;
      }

      return key;
    },
  }),
}));

const mockHandleEmailChange = vi.fn<() => void>();
const mockHandlePasswordChange = vi.fn<() => void>();
const mockHandleSubmit = vi.fn<() => void>();

interface MockLoginFormState {
  readonly values: { readonly email: string; readonly password: string };
  readonly errors: { readonly email?: string; readonly password?: string };
  readonly serverError: string | undefined;
  readonly isSubmitting: boolean;
  readonly handleEmailChange: typeof mockHandleEmailChange;
  readonly handlePasswordChange: typeof mockHandlePasswordChange;
  readonly handleSubmit: typeof mockHandleSubmit;
}

interface MockLocationState {
  readonly reason?: string;
}

const mockUseLoginForm = vi.fn<() => MockLoginFormState>();
const mockUseLocation =
  vi.fn<() => { readonly state: MockLocationState | undefined }>();

vi.mock('#features/auth/ui/hooks/useLoginForm', () => ({
  useLoginForm: () => mockUseLoginForm(),
}));

vi.mock('react-router-dom', () => ({
  useLocation: () => mockUseLocation(),
  Link: ({
    to,
    children,
  }: {
    readonly to: string;
    readonly children: React.ReactNode;
  }) => <a href={to}>{children}</a>,
}));

const initialLoginFormState: MockLoginFormState = {
  values: { email: '', password: '' },
  errors: {},
  serverError: undefined,
  isSubmitting: false,
  handleEmailChange: mockHandleEmailChange,
  handlePasswordChange: mockHandlePasswordChange,
  handleSubmit: mockHandleSubmit,
};

// ─── Tests ───────────────────────────────────────────────────────

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseLoginForm.mockReturnValue(initialLoginFormState);
    mockUseLocation.mockReturnValue({ state: undefined });
  });

  it('renders login title', () => {
    render(<LoginForm />);

    expect(screen.getByText('auth.login.title')).toBeInTheDocument();
  });

  it('renders subtitle', () => {
    render(<LoginForm />);

    expect(screen.getByText('auth.login.subtitle')).toBeInTheDocument();
  });

  it('explains why interactive sign-in is required after vault step-up', () => {
    mockUseLocation.mockReturnValue({
      state: { reason: 'step-up-required' },
    });

    render(<LoginForm />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'auth.login.freshAuthenticationRequired',
    );
  });

  it('renders email input with label', () => {
    render(<LoginForm />);

    expect(screen.getByLabelText('auth.login.emailLabel')).toBeInTheDocument();
  });

  it('renders password input with label', () => {
    render(<LoginForm />);

    expect(
      screen.getByLabelText('auth.login.passwordLabel'),
    ).toBeInTheDocument();
  });

  it('renders submit button with correct text', () => {
    render(<LoginForm />);

    expect(
      screen.getByRole('button', { name: 'auth.login.submit' }),
    ).toBeInTheDocument();
  });

  it('renders submitting text when isSubmitting is true', () => {
    mockUseLoginForm.mockReturnValue({
      ...initialLoginFormState,
      isSubmitting: true,
    });

    render(<LoginForm />);

    expect(
      screen.getByRole('button', { name: 'auth.login.submitting' }),
    ).toBeInTheDocument();
  });

  it('disables submit button when isSubmitting', () => {
    mockUseLoginForm.mockReturnValue({
      ...initialLoginFormState,
      isSubmitting: true,
    });

    render(<LoginForm />);

    expect(
      screen.getByRole('button', { name: 'auth.login.submitting' }),
    ).toBeDisabled();
  });

  it('renders server error as alert', () => {
    mockUseLoginForm.mockReturnValue({
      ...initialLoginFormState,
      serverError: 'auth.login.invalidCredentials',
    });

    render(<LoginForm />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'auth.login.invalidCredentials',
    );
  });

  it('does not render alert when no server error', () => {
    render(<LoginForm />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('renders register link', () => {
    render(<LoginForm />);

    const link = screen.getByRole('link', { name: 'auth.login.registerLink' });
    expect(link).toHaveAttribute('href', '/register');
  });

  it('calls handleSubmit on form submit', () => {
    render(<LoginForm />);

    const form = screen
      .getByRole('button', { name: 'auth.login.submit' })
      .closest('form');
    expect(form).not.toBeNull();
    fireEvent.submit(form ?? document.createElement('form'));

    expect(mockHandleSubmit).toHaveBeenCalled();
  });

  it('displays email validation error', () => {
    mockUseLoginForm.mockReturnValue({
      ...initialLoginFormState,
      errors: { email: 'auth.validation.emailRequired' },
    });

    render(<LoginForm />);

    expect(
      screen.getByText('auth.validation.emailRequired (min: 8)'),
    ).toBeInTheDocument();
  });

  it('displays password validation error', () => {
    mockUseLoginForm.mockReturnValue({
      ...initialLoginFormState,
      errors: { password: 'auth.validation.passwordMinLength' },
    });

    render(<LoginForm />);

    expect(
      screen.getByText('auth.validation.passwordMinLength (min: 8)'),
    ).toBeInTheDocument();
  });
});
