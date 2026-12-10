import { privacyDateFormat } from '@privacy/domain/constants/privacy-date-format';

describe('privacyDateFormat', () => {
  it('formats a UTC instant using the Warsaw calendar date', () => {
    expect(privacyDateFormat.format(new Date('2026-01-01T23:30:00.000Z'))).toBe(
      '2026-01-02',
    );
  });
});
