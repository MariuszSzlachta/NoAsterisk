import { describe, expect, it } from 'vitest';

import { maskEmail } from '#features/csv-import/model/anonymization/masker/mask-email';

describe('maskEmail', () => {
  it('keeps the first local-part character and the domain', () => {
    expect(maskEmail('demo@example.invalid')).toBe('d•••@example.invalid');
  });

  it('uses a fallback mask when the value has no local part', () => {
    expect(maskEmail('@example.invalid')).toBe('•••@•••');
  });
});
