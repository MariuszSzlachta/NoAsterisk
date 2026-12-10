import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import { DEFAULT_PREFERENCES } from '@auth/domain/user-preferences.vo';
import { mapUserRowToDomain } from '@auth/infrastructure/persistence/map-user-row-to-domain';
import { users } from '@shared/infrastructure/database/schema';

describe('mapUserRowToDomain', () => {
  const row: typeof users.$inferSelect = {
    id: 'user-1',
    email: 'member@example.com',
    passwordHash: 'synthetic-password-hash',
    role: UserRole.Member,
    workspaceId: 'workspace-1',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    displayName: 'Member',
    preferences: { ...DEFAULT_PREFERENCES },
    tokenVersion: 2,
    privacyPolicyVersion: 'privacy-alpha-1',
    termsVersion: 'terms-alpha-1',
    consentAt: new Date('2026-01-02T00:00:00.000Z'),
  };

  it('returns undefined for a missing database row', () => {
    expect(mapUserRowToDomain(undefined)).toBeUndefined();
  });

  it('rehydrates fields and maps nullable columns to undefined', () => {
    const mapped = mapUserRowToDomain({
      ...row,
      displayName: null,
      privacyPolicyVersion: null,
      termsVersion: null,
      consentAt: null,
    });

    expect(mapped).toBeInstanceOf(User);
    expect(mapped).toMatchObject({
      id: row.id,
      email: row.email,
      passwordHash: row.passwordHash,
      role: UserRole.Member,
      workspaceId: row.workspaceId,
      createdAt: row.createdAt,
      displayName: undefined,
      preferences: DEFAULT_PREFERENCES,
      tokenVersion: 2,
      privacyPolicyVersion: undefined,
      termsVersion: undefined,
      consentAt: undefined,
    });
  });

  it('rejects database rows with an unsupported persisted role', () => {
    expect(() => mapUserRowToDomain({ ...row, role: 'Unknown' })).toThrow(
      "Corrupted DB data: invalid user role 'Unknown'",
    );
  });

  it('rejects database rows with invalid persisted preferences', () => {
    expect(() => mapUserRowToDomain({ ...row, preferences: {} })).toThrow(
      'Corrupted DB data: invalid user preferences',
    );
  });
});
