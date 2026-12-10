import type { Action, ResourceType } from '@auth/domain/permission';
import type { JsonValue } from '@shared/types/json-value';
import { permissionActions } from '@auth/infrastructure/persistence/permission-actions';
import { resourceTypes } from '@auth/infrastructure/persistence/resource-types';

export const permissionValueGuards = {
  isResourceType: (value: string): value is ResourceType =>
    resourceTypes.includes(value),
  isActionList: (value: JsonValue): value is readonly Action[] =>
    Array.isArray(value) &&
    value.every(
      (item): item is Action =>
        typeof item === 'string' && permissionActions.includes(item),
    ),
};
