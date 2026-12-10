import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@auth/domain/user-role.enum';
import { ROLES_KEY } from '@auth/presentation/decorators/roles-metadata-key';

export const Roles = (
  ...roles: readonly UserRole[]
): ReturnType<typeof SetMetadata> => SetMetadata(ROLES_KEY, roles);
