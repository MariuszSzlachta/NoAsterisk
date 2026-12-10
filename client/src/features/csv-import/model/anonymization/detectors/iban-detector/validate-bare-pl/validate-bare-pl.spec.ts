import { describe, expect, it } from 'vitest';

import { validateBarePl } from '#features/csv-import/model/anonymization/detectors/iban-detector/validate-bare-pl/validate-bare-pl';

describe('validateBarePl', () => {
  describe('valid bare Polish accounts', () => {
    it('returns true for valid 26-digit Polish account', () => {
      expect(validateBarePl('61109010140000071219812874')).toBe(true);
    });

    it('returns true with spaces in input', () => {
      expect(validateBarePl('61 1090 1014 0000 0712 1981 2874')).toBe(true);
    });
  });

  describe('invalid bare Polish accounts', () => {
    it('returns false for wrong checksum', () => {
      expect(validateBarePl('61109010140000071219812875')).toBe(false);
    });

    it('returns false for wrong length (25 digits)', () => {
      expect(validateBarePl('6110901014000007121981287')).toBe(false);
    });

    it('returns false for wrong length (27 digits)', () => {
      expect(validateBarePl('611090101400000712198128741')).toBe(false);
    });
  });
});
