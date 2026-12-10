import { describe, expect, it } from 'vitest';

import { tokensToRow } from '#features/csv-import/model/parsing/csv-parser/helpers/tokens-to-row';

describe('tokensToRow', () => {
  it('trims headers and values and fills a missing token with an empty string', () => {
    expect(
      tokensToRow(
        [' date ', 'description', 'amount'],
        [' 2026-01-01 ', ' memo '],
      ),
    ).toEqual({
      date: '2026-01-01',
      description: 'memo',
      amount: '',
    });
  });
});
