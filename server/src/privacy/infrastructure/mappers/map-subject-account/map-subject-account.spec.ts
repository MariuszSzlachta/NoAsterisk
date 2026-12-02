import { mapSubjectAccount } from '@privacy/infrastructure/mappers/map-subject-account';

describe('mapSubjectAccount', () => {
  const createdAt = new Date('2026-02-02T00:00:00.000Z');
  const account = {
    id: 'subject',
    workspaceId: 'workspace',
    email: 'subject@example.test',
    createdAt,
    passwordHash: 'secret',
    tokenVersion: 4,
    role: 'Member',
    preferences: {
      currency: 'PLN',
      dateFormat: 'YYYY-MM-DD',
      language: 'pl',
      theme: 'dark',
      homePage: 'dashboard',
      other: 'private',
    },
  };

  it('permits only subject account fields and supported preferences', () => {
    const result = mapSubjectAccount(account);
    expect(result).toMatchObject({
      status: 'active',
      email: account.email,
      registeredAt: createdAt.toISOString(),
    });
    expect(result).not.toHaveProperty('passwordHash');
    expect(result).not.toHaveProperty('tokenVersion');
    expect(result).not.toHaveProperty('preferences.other');
  });

  it('returns blocked status and recorded document versions if present', () => {
    expect(
      mapSubjectAccount({
        ...account,
        role: 'Blocked',
        termsVersion: 'terms',
        privacyPolicyVersion: 'policy',
        consentAt: createdAt,
      }),
    ).toMatchObject({
      status: 'blocked',
      registrationDocuments: {
        termsVersion: 'terms',
        privacyPolicyVersion: 'policy',
        acknowledgedAt: createdAt.toISOString(),
      },
    });
  });
});
