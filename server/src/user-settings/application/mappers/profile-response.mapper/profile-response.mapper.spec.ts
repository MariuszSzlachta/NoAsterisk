import { ProfileResponseMapper } from '@user-settings/application/mappers/profile-response.mapper';
import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import { DEFAULT_PREFERENCES } from '@auth/domain/user-preferences.vo';
import type { UserPreferences } from '@auth/domain/user-preferences.vo';

describe('ProfileResponseMapper', () => {
  it('maps Member user to ProfileResponseDto', () => {
    const user = new User(
      'user-1',
      'test@example.com',
      '$2b$hash',
      UserRole.Member,
      'ws-1',
      new Date('2026-01-15T10:00:00Z'),
      'John Doe',
    );

    const dto = ProfileResponseMapper.toDto(user);

    expect(dto).toEqual({
      id: 'user-1',
      email: 'test@example.com',
      displayName: 'John Doe',
      role: 'Member',
      workspaceId: 'ws-1',
      createdAt: '2026-01-15T10:00:00.000Z',
      preferences: DEFAULT_PREFERENCES,
    });
  });

  it('maps Superuser role correctly', () => {
    const user = new User(
      'user-2',
      'admin@example.com',
      '$2b$hash',
      UserRole.Superuser,
      'ws-2',
      new Date('2026-02-01T08:00:00Z'),
    );

    const dto = ProfileResponseMapper.toDto(user);

    expect(dto.role).toBe('Superuser');
    expect(dto.displayName).toBeUndefined();
    expect(dto.preferences).toEqual(DEFAULT_PREFERENCES);
  });

  it('maps Blocked role correctly', () => {
    const user = new User(
      'user-4',
      'blocked@example.com',
      '$2b$hash',
      UserRole.Blocked,
      'ws-4',
      new Date('2026-04-01T08:00:00Z'),
    );

    expect(ProfileResponseMapper.toDto(user).role).toBe('Blocked');
  });

  it('maps custom preferences correctly', () => {
    const customPrefs: UserPreferences = {
      currency: 'EUR',
      dateFormat: 'YYYY-MM-DD',
      language: 'en',
      theme: 'light',
      homePage: 'transactions',
    };
    const user = new User(
      'user-3',
      'custom@example.com',
      '$2b$hash',
      UserRole.Member,
      'ws-3',
      new Date('2026-03-01T08:00:00Z'),
      undefined,
      customPrefs,
    );

    const dto = ProfileResponseMapper.toDto(user);

    expect(dto.preferences).toEqual(customPrefs);
  });
});
