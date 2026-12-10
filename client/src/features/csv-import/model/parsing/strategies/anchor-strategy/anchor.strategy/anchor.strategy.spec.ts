import { describe, expect, it } from 'vitest';

import { anchorStrategy } from '#features/csv-import/model/parsing/strategies/anchor-strategy';

describe('anchorStrategy', () => {
  it('reassembles tokens according to its strategy', () => {
    expect(
      anchorStrategy.reassemble(['2026-01-02', 'memo', 'other', '-2'], {
        expectedColumnCount: 3,
        separator: ',',
      }),
    ).toEqual(['2026-01-02', 'memo,other', '-2']);
  });
});
