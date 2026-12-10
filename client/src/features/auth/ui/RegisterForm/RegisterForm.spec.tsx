import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RegisterForm } from '#features/auth/ui/RegisterForm';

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
const mockHandleConfirmPasswordChange = vi.fn<() => void>();
const mockHandleInviteCodeChange = vi.fn<() => void>();
const mockHandleSubmit = vi.fn<() => void>();

interface MockRegisterFormState {
  readonly values: {
    readonly email: string;
    readonly password: string;
    readonly confirmPassword: string;
    readonly inviteCode: string;
  };
  readonly errors: {
    readonly email?: string;
    readonly password?: string;
    readonly confirmPassword?: string;
    readonly inviteCode?: string;
  };
  readonly serverError: string | undefined;
  readonly isSubmitting: boolean;
  readonly handleEmailChange: typeof mockHandleEmailChange;
  readonly handlePasswordChange: typeof mockHandlePasswordChange;
  readonly handleConfirmPasswordChange: typeof mockHandleConfirmPasswordChange;
  readonly handleInviteCodeChange: typeof mockHandleInviteCodeChange;
  readonly handleSubmit: typeof mockHandleSubmit;
}

const mockUseRegisterForm = vi.fn<() => MockRegisterFormState>();

vi.mock('#features/auth/ui/hooks/useRegisterForm', () => ({
  useRegisterForm: () => mockUseRegisterForm(),
}));

vi.mock('react-router-dom', () => ({
  Link: ({
    to,
    children,
  }: {
    readonly to: string;
    readonly children: React.ReactNode;
  }) => <a href={to}>{children}</a>,
}));

const initialRegisterFormState: MockRegisterFormState = {
  values: { email: '', password: '', confirmPassword: '', inviteCode: '' },
  errors: {},
  serverError: undefined,
  isSubmitting: false,
  handleEmailChange: mockHandleEmailChange,
  handlePasswordChange: mockHandlePasswordChange,
  handleConfirmPasswordChange: mockHandleConfirmPasswordChange,
  handleInviteCodeChange: mockHandleInviteCodeChange,
  handleSubmit: mockHandleSubmit,
};

// ─── Tests ───────────────────────────────────────────────────────

describe('RegisterForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseRegisterForm.mockReturnValue(initialRegisterFormState);
  });

  it('renders register title', () => {
    render(<RegisterForm />);

    expect(screen.getByText('auth.register.title')).toBeInTheDocument();
  });

  it('renders subtitle', () => {
    render(<RegisterForm />);

    expect(screen.getByText('auth.register.subtitle')).toBeInTheDocument();
  });

  it('renders email input with label', () => {
    render(<RegisterForm />);

    expect(
      screen.getByLabelText('auth.register.emailLabel'),
    ).toBeInTheDocument();
  });

  it('renders password input with label', () => {
    render(<RegisterForm />);

    expect(
      screen.getByLabelText('auth.register.passwordLabel'),
    ).toBeInTheDocument();
  });

  it('renders confirm password input with label', () => {
    render(<RegisterForm />);

    expect(
      screen.getByLabelText('auth.register.confirmPasswordLabel'),
    ).toBeInTheDocument();
  });

  it('renders invite code input with label', () => {
    render(<RegisterForm />);

    expect(
      screen.getByLabelText('auth.register.inviteCodeLabel'),
    ).toBeInTheDocument();
  });

  it('renders submit button with correct text', () => {
    render(<RegisterForm />);

    expect(
      screen.getByRole('button', { name: 'auth.register.submit' }),
    ).toBeInTheDocument();
  });

  it('renders submitting text when isSubmitting is true', () => {
    mockUseRegisterForm.mockReturnValue({
      ...initialRegisterFormState,
      isSubmitting: true,
    });

    render(<RegisterForm />);

    expect(
      screen.getByRole('button', { name: 'auth.register.submitting' }),
    ).toBeInTheDocument();
  });

  it('disables submit button when isSubmitting', () => {
    mockUseRegisterForm.mockReturnValue({
      ...initialRegisterFormState,
      isSubmitting: true,
    });

    render(<RegisterForm />);

    expect(
      screen.getByRole('button', { name: 'auth.register.submitting' }),
    ).toBeDisabled();
  });

  it('renders server error as alert', () => {
    mockUseRegisterForm.mockReturnValue({
      ...initialRegisterFormState,
      serverError: 'auth.register.emailConflict',
    });

    render(<RegisterForm />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'auth.register.emailConflict',
    );
  });

  it('does not render alert when no server error', () => {
    render(<RegisterForm />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('renders login link', () => {
    render(<RegisterForm />);

    const link = screen.getByRole('link', { name: 'auth.register.loginLink' });
    expect(link).toHaveAttribute('href', '/login');
  });

  it('calls handleSubmit on form submit', () => {
    render(<RegisterForm />);

    const form = screen
      .getByRole('button', { name: 'auth.register.submit' })
      .closest('form');
    expect(form).not.toBeNull();
    fireEvent.submit(form ?? document.createElement('form'));

    expect(mockHandleSubmit).toHaveBeenCalled();
  });

  it('displays email validation error', () => {
    mockUseRegisterForm.mockReturnValue({
      ...initialRegisterFormState,
      errors: { email: 'auth.validation.emailInvalid' },
    });

    render(<RegisterForm />);

    expect(
      screen.getByText('auth.validation.emailInvalid (min: 8)'),
    ).toBeInTheDocument();
  });

  it('displays password validation error', () => {
    mockUseRegisterForm.mockReturnValue({
      ...initialRegisterFormState,
      errors: { password: 'auth.validation.passwordMinLength' },
    });

    render(<RegisterForm />);

    expect(
      screen.getByText('auth.validation.passwordMinLength (min: 8)'),
    ).toBeInTheDocument();
  });

  it('displays confirm password validation error', () => {
    mockUseRegisterForm.mockReturnValue({
      ...initialRegisterFormState,
      errors: { confirmPassword: 'auth.validation.passwordsMismatch' },
    });

    render(<RegisterForm />);

    expect(
      screen.getByText('auth.validation.passwordsMismatch'),
    ).toBeInTheDocument();
  });

  it('displays invite code validation error', () => {
    mockUseRegisterForm.mockReturnValue({
      ...initialRegisterFormState,
      errors: { inviteCode: 'auth.validation.inviteCodeInvalid' },
    });

    render(<RegisterForm />);

    expect(
      screen.getByText('auth.validation.inviteCodeInvalid'),
    ).toBeInTheDocument();
  });
});
