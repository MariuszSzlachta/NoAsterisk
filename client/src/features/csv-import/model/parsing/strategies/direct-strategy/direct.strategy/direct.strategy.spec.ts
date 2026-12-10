import { describe, expect, it } from 'vitest';

import { directStrategy } from '#features/csv-import/model/parsing/strategies/direct-strategy';

describe('directStrategy', () => {
  it('reassembles tokens according to its strategy', () => {
    expect(
      directStrategy.reassemble(['date', 'memo'], {
        expectedColumnCount: 3,
        separator: ',',
      }),
    ).toEqual(['date', 'memo', '']);
  });
});
