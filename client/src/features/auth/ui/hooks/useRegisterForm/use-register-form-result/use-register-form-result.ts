import type { FieldErrors } from '#features/auth/model/types/field-errors';
import type { RegisterFormValues } from '#features/auth/model/types/register-form-values';

export interface UseRegisterFormResult {
  readonly values: RegisterFormValues;
  readonly errors: FieldErrors;
  readonly serverError: string | undefined;
  readonly isSubmitting: boolean;
  readonly handleEmailChange: (e: {
    readonly target: { readonly value: string };
  }) => void;
  readonly handlePasswordChange: (e: {
    readonly target: { readonly value: string };
  }) => void;
  readonly handleConfirmPasswordChange: (e: {
    readonly target: { readonly value: string };
  }) => void;
  readonly handleInviteCodeChange: (e: {
    readonly target: { readonly value: string };
  }) => void;
  readonly handlePrivacyAcceptedChange: (e: {
    readonly target: { readonly checked: boolean };
  }) => void;
  readonly handleTermsAcceptedChange: (e: {
    readonly target: { readonly checked: boolean };
  }) => void;
  readonly handleSubmit: (e: { readonly preventDefault: () => void }) => void;
}
