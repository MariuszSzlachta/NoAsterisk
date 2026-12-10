/**
 * ARCH-EXCEPTION: User remains in server/ (not extracted to packages/domain/).
 * Reason: Auth entities (User, Permission) are server-only infrastructure concerns,
 * not financial domain. They will never be shared with the client package.
 */
import { DomainError } from '@budget/domain';
import { UserRole } from '@auth/domain/user-role.enum';
import { userEmailPattern } from '@auth/domain/user-email-pattern';
import {
  DEFAULT_PREFERENCES,
  UserPreferences,
} from '@auth/domain/user-preferences.vo';

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly role: UserRole,
    public readonly workspaceId: string,
    public readonly createdAt: Date,
    public readonly displayName?: string,
    public readonly preferences: UserPreferences = DEFAULT_PREFERENCES,
    public readonly tokenVersion: number = 0,
    public readonly privacyPolicyVersion?: string,
    public readonly termsVersion?: string,
    public readonly consentAt?: Date,
  ) {
    if (!id) {
      throw new DomainError('User ID cannot be empty');
    }

    if (!email) {
      throw new DomainError('User email cannot be empty');
    }

    if (!userEmailPattern.test(email)) {
      throw new DomainError('User email is invalid');
    }

    if (!passwordHash) {
      throw new DomainError('User passwordHash cannot be empty');
    }

    if (!workspaceId) {
      throw new DomainError('User workspaceId cannot be empty');
    }
  }

  static create(props: {
    readonly email: string;
    readonly passwordHash: string;
    readonly role: UserRole;
    readonly workspaceId: string;
    readonly privacyPolicyVersion?: string;
    readonly termsVersion?: string;
    readonly consentAt?: Date;
  }): User {
    return new User(
      crypto.randomUUID(),
      props.email,
      props.passwordHash,
      props.role,
      props.workspaceId,
      new Date(),
      undefined,
      DEFAULT_PREFERENCES,
      0,
      props.privacyPolicyVersion,
      props.termsVersion,
      props.consentAt,
    );
  }

  isSuperuser(): boolean {
    return this.role === UserRole.Superuser;
  }

  updateDisplayName(name: string): User {
    const trimmed = name.trim();
    if (trimmed.length > 50) {
      throw new DomainError('Display name cannot exceed 50 characters');
    }

    return new User(
      this.id,
      this.email,
      this.passwordHash,
      this.role,
      this.workspaceId,
      this.createdAt,
      trimmed || undefined,
      this.preferences,
      this.tokenVersion,
      this.privacyPolicyVersion,
      this.termsVersion,
      this.consentAt,
    );
  }

  changePassword(newPasswordHash: string): User {
    if (!newPasswordHash) {
      throw new DomainError('Password hash cannot be empty');
    }

    return new User(
      this.id,
      this.email,
      newPasswordHash,
      this.role,
      this.workspaceId,
      this.createdAt,
      this.displayName,
      this.preferences,
      this.tokenVersion + 1,
      this.privacyPolicyVersion,
      this.termsVersion,
      this.consentAt,
    );
  }

  incrementTokenVersion(): User {
    return new User(
      this.id,
      this.email,
      this.passwordHash,
      this.role,
      this.workspaceId,
      this.createdAt,
      this.displayName,
      this.preferences,
      this.tokenVersion + 1,
      this.privacyPolicyVersion,
      this.termsVersion,
      this.consentAt,
    );
  }

  block(): User {
    if (this.role === UserRole.Superuser) {
      throw new DomainError('Cannot block a Superuser');
    }

    if (this.role === UserRole.Blocked) {
      throw new DomainError('User is already blocked');
    }

    return new User(
      this.id,
      this.email,
      this.passwordHash,
      UserRole.Blocked,
      this.workspaceId,
      this.createdAt,
      this.displayName,
      this.preferences,
      this.tokenVersion + 1,
      this.privacyPolicyVersion,
      this.termsVersion,
      this.consentAt,
    );
  }

  unblock(): User {
    if (this.role !== UserRole.Blocked) {
      throw new DomainError('User is not blocked');
    }

    return new User(
      this.id,
      this.email,
      this.passwordHash,
      UserRole.Member,
      this.workspaceId,
      this.createdAt,
      this.displayName,
      this.preferences,
      this.tokenVersion,
      this.privacyPolicyVersion,
      this.termsVersion,
      this.consentAt,
    );
  }

  updatePreferences(partial: Partial<UserPreferences>): User {
    const merged: UserPreferences = { ...this.preferences, ...partial };
    return new User(
      this.id,
      this.email,
      this.passwordHash,
      this.role,
      this.workspaceId,
      this.createdAt,
      this.displayName,
      merged,
      this.tokenVersion,
      this.privacyPolicyVersion,
      this.termsVersion,
      this.consentAt,
    );
  }
}
