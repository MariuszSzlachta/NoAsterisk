import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { canonicalizeEmail } from '#features/auth/model/canonicalize-email';
import { hasErrors } from '#features/auth/model/has-errors';
import { REGISTRATION_CONSENT } from '#features/auth/model/registration-consent';
import type { FieldErrors } from '#features/auth/model/types/field-errors';
import type { RegisterFormValues } from '#features/auth/model/types/register-form-values';
import { validateRegisterForm } from '#features/auth/model/validate-register-form';
import { DASHBOARD_ROUTE } from '#features/auth/ui/hooks/useRegisterForm/constants/dashboard-route';
import { INITIAL_REGISTER_VALUES } from '#features/auth/ui/hooks/useRegisterForm/initial-register-values';
import type { UseRegisterFormResult } from '#features/auth/ui/hooks/useRegisterForm/use-register-form-result';
import { useRegisterMutation } from '#features/auth/ui/hooks/useRegisterMutation';

export const useRegisterForm = (): UseRegisterFormResult => {
  const navigate = useNavigate();
  const { isLoading, error, mutateAsync } = useRegisterMutation();

  const [values, setValues] = useState<RegisterFormValues>(
    INITIAL_REGISTER_VALUES,
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleEmailChange = (e: {
    readonly target: { readonly value: string };
  }): void => {
    setValues((prev) => ({ ...prev, email: e.target.value }));
    setErrors((prev) => ({ ...prev, email: undefined }));
  };

  const handlePasswordChange = (e: {
    readonly target: { readonly value: string };
  }): void => {
    setValues((prev) => ({ ...prev, password: e.target.value }));
    setErrors((prev) => ({ ...prev, password: undefined }));
  };

  const handleConfirmPasswordChange = (e: {
    readonly target: { readonly value: string };
  }): void => {
    setValues((prev) => ({ ...prev, confirmPassword: e.target.value }));
    setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
  };

  const handleInviteCodeChange = (e: {
    readonly target: { readonly value: string };
  }): void => {
    setValues((prev) => ({ ...prev, inviteCode: e.target.value }));
    setErrors((prev) => ({ ...prev, inviteCode: undefined }));
  };

  const handlePrivacyAcceptedChange = (e: {
    readonly target: { readonly checked: boolean };
  }): void => {
    setValues((prev) => ({ ...prev, privacyAccepted: e.target.checked }));
    setErrors((prev) => ({ ...prev, privacyAccepted: undefined }));
  };

  const handleTermsAcceptedChange = (e: {
    readonly target: { readonly checked: boolean };
  }): void => {
    setValues((prev) => ({ ...prev, termsAccepted: e.target.checked }));
    setErrors((prev) => ({ ...prev, termsAccepted: undefined }));
  };

  const handleSubmit = (e: { readonly preventDefault: () => void }): void => {
    e.preventDefault();

    if (isLoading) {
      return;
    }

    const validationErrors = validateRegisterForm(values);
    setErrors(validationErrors);

    if (hasErrors(validationErrors)) {
      return;
    }

    const body = {
      email: canonicalizeEmail(values.email),
      password: values.password,
      privacyPolicyVersion: REGISTRATION_CONSENT.privacyPolicyVersion,
      termsVersion: REGISTRATION_CONSENT.termsVersion,
      ...(values.inviteCode.trim() && { inviteCode: values.inviteCode.trim() }),
    };

    void mutateAsync(body)
      .then(() => {
        setValues(INITIAL_REGISTER_VALUES);
        void navigate(DASHBOARD_ROUTE);
      })
      .catch(() => undefined);
  };

  return {
    values,
    errors,
    serverError: error,
    isSubmitting: isLoading,
    handleEmailChange,
    handlePasswordChange,
    handleConfirmPasswordChange,
    handleInviteCodeChange,
    handlePrivacyAcceptedChange,
    handleTermsAcceptedChange,
    handleSubmit,
  };
};
