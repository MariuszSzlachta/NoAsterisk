import { SortDirection } from '@shared/application/types/paged-query.types';
import { SORT_DIR_MAP } from '@transactions/presentation/sort-direction-map';

describe('SORT_DIR_MAP', () => {
  it('maps supported sort directions to the application values', () => {
    expect(SORT_DIR_MAP).toEqual({
      asc: SortDirection.Asc,
      desc: SortDirection.Desc,
    });
  });
});
