import { describe, expect, it } from 'vitest';

import { longestStreak } from '#features/csv-import/model/parsing/separator-detector/helpers/longest-streak';

describe('longestStreak', () => {
  it('returns the longest sequence close to the modal separator count', () => {
    expect(longestStreak([2, 1, 2, 0, 3, 2], 2)).toBe(3);
  });

  it('returns zero when no line has a separator', () => {
    expect(longestStreak([0, 0, 0], 0)).toBe(0);
  });
});
