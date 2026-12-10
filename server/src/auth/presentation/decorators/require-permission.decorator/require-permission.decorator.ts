import { SetMetadata } from '@nestjs/common';
import type { RequiredPermission } from '@auth/presentation/decorators/require-permission.decorator/types';
import { REQUIRED_PERMISSION_KEY } from '@auth/presentation/decorators/required-permission-metadata-key';

export const RequirePermission = (
  permission: RequiredPermission,
): ReturnType<typeof SetMetadata> =>
  SetMetadata(REQUIRED_PERMISSION_KEY, permission);
