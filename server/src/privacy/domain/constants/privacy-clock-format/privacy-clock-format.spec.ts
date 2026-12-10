import { privacyClockFormat } from '@privacy/domain/constants/privacy-clock-format';

describe('privacyClockFormat', () => {
  it('formats the Warsaw clock with seconds and zero-based hours', () => {
    expect(
      privacyClockFormat.format(new Date('2027-01-01T23:00:01.000Z')),
    ).toBe('00:00:01');
  });
});
