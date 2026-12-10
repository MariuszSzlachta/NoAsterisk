import { describe, expect, it } from 'vitest';

import { maskNip } from '#features/csv-import/model/anonymization/masker/mask-nip';

describe('maskNip', () => {
  it('normalizes separators and keeps the configured edge digits', () => {
    expect(maskNip('123-456-78-90')).toBe('123-•••-••-90');
  });
});
