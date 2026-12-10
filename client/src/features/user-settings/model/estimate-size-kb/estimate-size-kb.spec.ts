import { describe, expect, it } from 'vitest';

import { estimateSizeKb } from '#features/user-settings/model/estimate-size-kb';

describe('estimateSizeKb', () => {
  it('estimates UTF-8 encoded size and rounds to the nearest kilobyte', () => {
    expect(estimateSizeKb('é'.repeat(256))).toBe(1);
    expect(estimateSizeKb('x'.repeat(256))).toBe(0);
  });
});
