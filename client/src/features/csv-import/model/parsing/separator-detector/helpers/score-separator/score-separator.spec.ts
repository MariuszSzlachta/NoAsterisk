import { describe, expect, it } from 'vitest';

import { scoreSeparator } from '#features/csv-import/model/parsing/separator-detector/helpers/score-separator';

describe('scoreSeparator', () => {
  it('gives a higher score to a separator repeated across rows', () => {
    expect(scoreSeparator(['a;b;c', 'd;e;f'], ';')).toBeGreaterThan(0);
  });

  it('returns zero when no candidate separator appears', () => {
    expect(scoreSeparator(['abc', 'def'], ',')).toBe(0);
  });
});
