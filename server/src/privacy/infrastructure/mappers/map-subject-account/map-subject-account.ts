import type { SubjectAccount } from '@privacy/infrastructure/repositories/postgres-subject-data/types';

export const mapSubjectAccount = (account: SubjectAccount): object => ({
  id: account.id,
  email: account.email,
  displayName: account.displayName,
  status: account.role === 'Blocked' ? 'blocked' : 'active',
  role: account.role,
  workspaceId: account.workspaceId,
  registeredAt: account.createdAt.toISOString(),
  preferences: {
    currency: account.preferences.currency,
    dateFormat: account.preferences.dateFormat,
    language: account.preferences.language,
    theme: account.preferences.theme,
    homePage: account.preferences.homePage,
  },
  registrationDocuments: {
    termsVersion: account.termsVersion,
    privacyPolicyVersion: account.privacyPolicyVersion,
    acknowledgedAt: account.consentAt?.toISOString(),
  },
});
