import { describe, expect, it } from 'vitest';

import { findMode } from '#features/csv-import/model/parsing/separator-detector/helpers/find-mode';

describe('findMode', () => {
  it('returns the most frequent count', () => {
    expect(findMode([2, 3, 2, 1, 2])).toEqual({ count: 2, frequency: 3 });
  });

  it('prefers the larger count when frequencies tie', () => {
    expect(findMode([2, 2, 3, 3])).toEqual({ count: 3, frequency: 2 });
  });
});
