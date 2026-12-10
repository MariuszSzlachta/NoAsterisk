import type { JsonValue } from '@shared/types/json-value';
import type { SortDirection } from '@shared/application/types/paged-query.types/sort-direction';

export interface SortOption<T extends string = string> {
  readonly field: T;
  readonly direction: SortDirection;
}

export interface PageOptions {
  readonly page: number;
  readonly limit: number;
}

export interface PagedQuery<
  TFilter = Readonly<Record<string, JsonValue>>,
  TSortField extends string = string,
> {
  readonly page: PageOptions;
  readonly sort?: SortOption<TSortField>;
  readonly filter?: TFilter;
}

export interface PagedResult<T> {
  readonly data: readonly T[];
  readonly meta: {
    readonly page: number;
    readonly limit: number;
    readonly total: number;
    readonly totalPages: number;
  };
}
