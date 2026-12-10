import { privacyLocalDate } from '@privacy/domain/dates/privacy-local-date';

describe('privacyLocalDate', () => {
  it('formats timestamps using the configured Warsaw calendar date', () => {
    expect(privacyLocalDate('2026-01-01T00:30:00.000Z')).toBe('2026-01-01');
    expect(privacyLocalDate('2026-01-01T23:30:00.000Z')).toBe('2026-01-02');
  });
});
