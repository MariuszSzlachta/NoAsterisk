import { describe, expect, it } from 'vitest';

import { normalizeNbsp } from '#features/csv-import/model/parsing/shared/text-normalizers/normalize-nbsp';

describe('normalizeNbsp', () => {
  it('replaces non-breaking spaces with regular spaces', () => {
    expect(normalizeNbsp('synthetic\u00a0value')).toBe('synthetic value');
  });
});
