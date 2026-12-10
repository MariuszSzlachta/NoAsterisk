import { Permission } from '@auth/domain/permission';
import { permissionValueGuards } from '@auth/infrastructure/persistence/permission-value-guards';
import { permissions } from '@shared/infrastructure/database/schema';

export const mapPermissionRowToDomain = (
  row: typeof permissions.$inferSelect | undefined,
): Permission | undefined => {
  if (row === undefined) {
    return undefined;
  }

  if (!permissionValueGuards.isResourceType(row.resourceType)) {
    throw new Error(
      `Corrupted DB data: invalid permission resource '${row.resourceType}'`,
    );
  }

  const actions = row.actions;
  if (!permissionValueGuards.isActionList(actions)) {
    throw new Error('Corrupted DB data: invalid permission actions');
  }

  return new Permission(
    row.id,
    row.userId,
    row.resourceType,
    row.resourceId,
    actions,
    row.createdAt,
  );
};
