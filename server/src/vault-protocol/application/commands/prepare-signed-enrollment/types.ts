import type { CurrentUserPayload } from '@shared/auth/current-user';
import type { SignedEnrollmentInput } from '@vault-protocol/domain/entities/signed-enrollment';

export interface PrepareSignedEnrollmentCommand {
  readonly user: CurrentUserPayload;
  readonly recoveryConfirmed: boolean;
  readonly intent:
    | Omit<
        Extract<SignedEnrollmentInput, { readonly purpose: 'trusted' }>,
        'accountId' | 'workspaceId'
      >
    | Omit<
        Extract<
          SignedEnrollmentInput,
          { readonly purpose: 'initial' | 'recovery' }
        >,
        'accountId' | 'workspaceId'
      >;
}
