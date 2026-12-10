import { privacyLocalMidnight } from '@privacy/domain/dates/privacy-local-midnight';

describe('privacyLocalMidnight', () => {
  it.each([
    ['2027-12-10', '2027-12-09T23:00:00.000Z'],
    ['2027-06-10', '2027-06-09T22:00:00.000Z'],
    ['2027-03-28', '2027-03-27T23:00:00.000Z'],
    ['2027-03-29', '2027-03-28T22:00:00.000Z'],
    ['2027-10-31', '2027-10-30T22:00:00.000Z'],
    ['2027-11-01', '2027-10-31T23:00:00.000Z'],
  ])('converts Warsaw midnight on %s to %s', (date, expected) => {
    expect(privacyLocalMidnight(date).toISOString()).toBe(expected);
  });
});
