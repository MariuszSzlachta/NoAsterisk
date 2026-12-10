import { describe, expect, it } from 'vitest';

import { overflowMergeStrategy } from '#features/csv-import/model/parsing/strategies/overflow-merge-strategy';

describe('overflowMergeStrategy', () => {
  it('reassembles tokens according to its strategy', () => {
    expect(
      overflowMergeStrategy.reassemble(['date', 'memo', 'extra', '-2'], {
        expectedColumnCount: 3,
        separator: ',',
        overflowColumnIndex: 1,
      }),
    ).toEqual(['date', 'memo,extra', '-2']);
  });
});
