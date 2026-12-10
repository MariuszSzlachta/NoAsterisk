import { describe, expect, it } from 'vitest';

import { maskPhone } from '#features/csv-import/model/anonymization/masker/mask-phone';

describe('maskPhone', () => {
  it('keeps only the final three digits after normalization', () => {
    expect(maskPhone('+00 000 000 123')).toBe('••• ••• 123');
  });
});
