import { readPrivacyOperators } from '@privacy/infrastructure/configuration/read-privacy-operators';

describe('readPrivacyOperators', () => {
  it('requires explicit valid operator identifiers', () => {
    expect(() => readPrivacyOperators(undefined)).toThrow(
      'Invalid privacy operator configuration.',
    );
    expect(() => readPrivacyOperators('invalid')).toThrow(
      'Invalid privacy operator configuration.',
    );
    const operator = '8c96d9ac-bc2d-4ed1-8c22-eaf61805ca3b';
    expect(readPrivacyOperators(`${operator}, ${operator}`)).toEqual(
      new Set([operator]),
    );
  });
});
