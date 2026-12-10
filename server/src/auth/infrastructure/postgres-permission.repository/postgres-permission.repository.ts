import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { Permission } from '@auth/domain/permission';
import type { Action, ResourceType } from '@auth/domain/permission';
import { PermissionRepository } from '@auth/domain/ports/permission.repository';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { permissions } from '@shared/infrastructure/database/schema';
import { mapPermissionRowToDomain } from '@auth/infrastructure/persistence/map-permission-row-to-domain';

@Injectable()
export class PostgresPermissionRepository implements PermissionRepository {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDatabase) {}

  async save(permission: Permission): Promise<Permission> {
    await this.db
      .insert(permissions)
      .values({
        id: permission.id,
        userId: permission.userId,
        resourceType: permission.resourceType,
        resourceId: permission.resourceId,
        actions: permission.actions,
        createdAt: permission.createdAt,
      })
      .onConflictDoUpdate({
        target: permissions.id,
        set: {
          actions: permission.actions,
        },
      });
    return permission;
  }

  async findByUserAndResource(
    userId: string,
    resourceType: ResourceType,
    resourceId: string,
  ): Promise<Permission | undefined> {
    const rows = await this.db
      .select()
      .from(permissions)
      .where(
        and(
          eq(permissions.userId, userId),
          eq(permissions.resourceType, resourceType),
          eq(permissions.resourceId, resourceId),
        ),
      );
    return mapPermissionRowToDomain(rows[0]);
  }

  async hasPermission(
    userId: string,
    resourceType: ResourceType,
    resourceId: string,
    action: Action,
  ): Promise<boolean> {
    const permission = await this.findByUserAndResource(
      userId,
      resourceType,
      resourceId,
    );
    if (!permission) {
      return false;
    }

    return permission.hasAction(action);
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.db.delete(permissions).where(eq(permissions.userId, userId));
  }
}
