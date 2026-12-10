import { describe, expect, it } from 'vitest';

import { scoreSample } from '#features/csv-import/model/parsing/amount-parser/score-sample';

describe('scoreSample', () => {
  it('scores comma decimals as Polish formatting', () => {
    expect(scoreSample('12,50')).toEqual({ pl: 1, en: 0 });
  });

  it('scores dot decimals as English formatting', () => {
    expect(scoreSample('12.50')).toEqual({ pl: 0, en: 1 });
  });

  it('returns a neutral score when the sample is ambiguous', () => {
    expect(scoreSample('1250')).toEqual({ pl: 0, en: 0 });
    expect(scoreSample('')).toEqual({ pl: 0, en: 0 });
  });
});
