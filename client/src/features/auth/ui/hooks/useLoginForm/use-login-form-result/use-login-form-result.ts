import type { FieldErrors } from '#features/auth/model/types/field-errors';
import type { LoginFormValues } from '#features/auth/model/types/login-form-values';

export interface UseLoginFormResult {
  readonly values: LoginFormValues;
  readonly errors: FieldErrors;
  readonly serverError: string | undefined;
  readonly isSubmitting: boolean;
  readonly isPasskeySubmitting: boolean;
  readonly handlePasskeyLogin: () => void;
  readonly handleEmailChange: (e: {
    readonly target: { readonly value: string };
  }) => void;
  readonly handlePasswordChange: (e: {
    readonly target: { readonly value: string };
  }) => void;
  readonly handleSubmit: (e: { readonly preventDefault: () => void }) => void;
}
