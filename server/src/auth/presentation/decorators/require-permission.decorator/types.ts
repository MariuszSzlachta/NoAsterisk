import type { Action, ResourceType } from '@auth/domain/permission';

export interface RequiredPermission {
  readonly resourceType: ResourceType;
  readonly action: Action;
}
