import { SortDirection } from '@shared/application/types/paged-query.types';

export const SORT_DIR_MAP: Record<'asc' | 'desc', SortDirection> = {
  asc: SortDirection.Asc,
  desc: SortDirection.Desc,
};
