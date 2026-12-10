import type { CurrentUserPayload } from '@shared/auth/current-user';
import type { SignedEnrollmentFinalization } from '@vault-protocol/domain/entities/signed-enrollment';

export interface FinalizeSignedEnrollmentCommand {
  readonly user: CurrentUserPayload;
  readonly request:
    | Omit<
        Extract<SignedEnrollmentFinalization, { readonly purpose: 'trusted' }>,
        'accountId' | 'workspaceId' | 'authDeadline'
      >
    | Omit<
        Extract<
          SignedEnrollmentFinalization,
          { readonly purpose: 'initial' | 'recovery' }
        >,
        'accountId' | 'workspaceId' | 'authDeadline'
      >;
}
