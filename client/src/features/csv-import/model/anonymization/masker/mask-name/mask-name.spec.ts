import { describe, expect, it } from 'vitest';

import { maskName } from '#features/csv-import/model/anonymization/masker/mask-name';

describe('maskName', () => {
  it('keeps initials for whitespace and hyphen-separated name parts', () => {
    expect(maskName('Anna Demo-Example')).toBe('A••• D••• E••••••');
  });

  it('caps the number of mask characters for a long part', () => {
    expect(maskName('Extraordinary')).toBe('E••••••');
  });
});
