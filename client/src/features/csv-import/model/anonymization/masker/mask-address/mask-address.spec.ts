import { describe, expect, it } from 'vitest';

import { maskAddress } from '#features/csv-import/model/anonymization/masker/mask-address';

describe('maskAddress', () => {
  it('preserves a recognized address prefix and masks the remaining value', () => {
    expect(maskAddress('ul. Fikcyjna 12/3')).toBe('ul. •••');
  });

  it('uses the generic mask when no supported prefix is present', () => {
    expect(maskAddress('Fikcyjna 12/3')).toBe('••• •••');
  });
});
