import { describe, expect, it } from 'vitest';

import { COMPANY_PREFIX_ABBREVIATIONS } from '#features/csv-import/model/anonymization/company-prefix-abbreviations';

describe('COMPANY_PREFIX_ABBREVIATIONS', () => {
  it('keeps dotted forms and supported short prefixes', () => {
    expect(COMPANY_PREFIX_ABBREVIATIONS).toContain('p.h.u.');
    expect(COMPANY_PREFIX_ABBREVIATIONS).toContain('phu');
  });

  it('omits long company descriptions without an abbreviation form', () => {
    expect(COMPANY_PREFIX_ABBREVIATIONS).not.toContain('zakład');
  });
});
