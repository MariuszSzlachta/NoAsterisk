import { DomainError } from '@budget/domain';

import type { Action, ResourceType } from '@auth/domain/permission/types';

export class Permission {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly resourceType: ResourceType,
    public readonly resourceId: string,
    public readonly actions: readonly Action[],
    public readonly createdAt: Date,
  ) {
    if (!id) {
      throw new DomainError('Permission ID cannot be empty');
    }

    if (!userId) {
      throw new DomainError('Permission userId cannot be empty');
    }

    if (!resourceId) {
      throw new DomainError('Permission resourceId cannot be empty');
    }

    if (actions.length === 0) {
      throw new DomainError('Permission must have at least one action');
    }
  }

  static create(props: {
    readonly userId: string;
    readonly resourceType: ResourceType;
    readonly resourceId: string;
    readonly actions: readonly Action[];
  }): Permission {
    return new Permission(
      crypto.randomUUID(),
      props.userId,
      props.resourceType,
      props.resourceId,
      props.actions,
      new Date(),
    );
  }

  hasAction(action: Action): boolean {
    return this.actions.includes(action);
  }
}
