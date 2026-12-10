import { User } from '@auth/domain/user.entity';
import { UserRole } from '@auth/domain/user-role.enum';
import type { BuildUserOverrides } from '@user-settings/application/commands/test-fixtures/build-user/types';

export const buildUser = (overrides: BuildUserOverrides = {}): User =>
  new User(
    overrides.id ?? 'user-1',
    'user@test.com',
    '$hash$',
    overrides.role ?? UserRole.Member,
    'ws-1',
    new Date(),
  );
