import type { Permission, ResourceType, Action } from '@auth/domain/permission';

// ARCH-EXCEPTION: global-scope — permissions are user-scoped ACL records, not tenant-root records.

export interface PermissionRepository {
  save(permission: Permission): Promise<Permission>;
  findByUserAndResource(
    userId: string,
    resourceType: ResourceType,
    resourceId: string,
  ): Promise<Permission | undefined>;
  hasPermission(
    userId: string,
    resourceType: ResourceType,
    resourceId: string,
    action: Action,
  ): Promise<boolean>;
  deleteByUserId(userId: string): Promise<void>;
}
